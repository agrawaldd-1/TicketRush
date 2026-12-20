import mongoose from "mongoose";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";

import { ManagementEvent } from "../models/ManagementEvent.js";
import { UserBooking } from "../models/UserBooking.js";
import {
    getShowRoomId,
    getEventRoomId,
} from "../utils/showRoomId.js";

const SEAT_LOCK_DURATION_MS = 5 * 60 * 1000;

// Map<roomId, Map<seatLabel, { userId, expiresAt, timeoutId }>>
const showSeatLocks = new Map();

// Map<eventRoomId, Map<userId, { ticketCount, expiresAt, timeoutId }>>
const eventTicketLocks = new Map();

let ioInstance = null;

const getOrCreateEventLocks = (roomId) => {
    if (!eventTicketLocks.has(roomId)) {
        eventTicketLocks.set(roomId, new Map());
    }

    return eventTicketLocks.get(roomId);
};

const pruneExpiredEventLocks = (roomId) => {
    const roomLocks = eventTicketLocks.get(roomId);

    if (!roomLocks) {
        return;
    }

    const now = Date.now();

    for (const [uid, lock] of roomLocks.entries()) {
        if (lock.expiresAt <= now) {
            clearTimeout(lock.timeoutId);
            roomLocks.delete(uid);
        }
    }

    if (roomLocks.size === 0) {
        eventTicketLocks.delete(roomId);
    }
};

export const getEventLockedTicketCount = (eventId, excludeUserId = null) => {
    const roomId = getEventRoomId(eventId);
    pruneExpiredEventLocks(roomId);

    const roomLocks = eventTicketLocks.get(roomId);

    if (!roomLocks) {
        return 0;
    }

    let total = 0;

    for (const [uid, lock] of roomLocks.entries()) {
        if (excludeUserId && String(uid) === String(excludeUserId)) {
            continue;
        }

        total += Number(lock.ticketCount || 0);
    }

    return total;
};

export const getEventUserLock = (eventId, userId) => {
    if (!eventId || !userId) {
        return null;
    }

    const roomId = getEventRoomId(eventId);
    pruneExpiredEventLocks(roomId);

    const roomLocks = eventTicketLocks.get(roomId);
    const lock = roomLocks?.get(String(userId));

    if (!lock || lock.expiresAt <= Date.now()) {
        return null;
    }

    return {
        ticketCount: lock.ticketCount,
        expiresAt: lock.expiresAt,
    };
};

export const releaseEventLockForUser = (
    eventId,
    userId,
    bookedTicketCount = 0
) => {
    const roomId = getEventRoomId(eventId);
    const roomLocks = eventTicketLocks.get(roomId);

    if (roomLocks) {
        const existing = roomLocks.get(String(userId));

        if (existing) {
            clearTimeout(existing.timeoutId);
            roomLocks.delete(String(userId));
        }

        if (roomLocks.size === 0) {
            eventTicketLocks.delete(roomId);
        }
    }

    if (ioInstance) {
        ioInstance.to(roomId).emit("eventTicketsBooked", {
            eventId: String(eventId),
            bookedByUserId: String(userId),
            bookedTicketCount,
            totalLockedTickets: getEventLockedTicketCount(eventId),
        });
    }
};

const getOrCreateRoomLocks = (roomId) => {
    if (!showSeatLocks.has(roomId)) {
        showSeatLocks.set(roomId, new Map());
    }

    return showSeatLocks.get(roomId);
};

const pruneExpiredLocks = (roomId) => {
    const roomLocks = showSeatLocks.get(roomId);

    if (!roomLocks) {
        return;
    }

    const now = Date.now();

    for (const [seatLabel, lock] of roomLocks.entries()) {
        if (lock.expiresAt <= now) {
            clearTimeout(lock.timeoutId);
            roomLocks.delete(seatLabel);
        }
    }

    if (roomLocks.size === 0) {
        showSeatLocks.delete(roomId);
    }
};

export const getActiveLockedSeats = (scheduleId, theaterId, timeSlot) => {
    const roomId = getShowRoomId(scheduleId, theaterId, timeSlot);
    pruneExpiredLocks(roomId);

    const roomLocks = showSeatLocks.get(roomId);

    if (!roomLocks) {
        return [];
    }

    const locks = [];

    for (const [seatLabel, lock] of roomLocks.entries()) {
        locks.push({
            seatLabel,
            userId: lock.userId,
            expiresAt: lock.expiresAt,
        });
    }

    return locks;
};

export const releaseRoomLocksForSeats = (
    scheduleId,
    theaterId,
    timeSlot,
    seatLabels = []
) => {
    const roomId = getShowRoomId(scheduleId, theaterId, timeSlot);
    const roomLocks = showSeatLocks.get(roomId);

    if (!roomLocks) {
        return;
    }

    for (const seatLabel of seatLabels) {
        const existing = roomLocks.get(seatLabel);

        if (existing) {
            clearTimeout(existing.timeoutId);
            roomLocks.delete(seatLabel);
        }
    }

    if (roomLocks.size === 0) {
        showSeatLocks.delete(roomId);
    }

    if (ioInstance && seatLabels.length > 0) {
        ioInstance.to(roomId).emit("seatsBooked", { seatLabels });
    }
};

export const initializeSocket = (server) => {
    const io = new Server(server, {
        cors: {
            origin: process.env.CLIENT_URL || "http://localhost:5173",
            methods: ["GET", "POST"],
            credentials: true,
        },
    });

    ioInstance = io;

    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth?.token;

            if (!token) {
                return next(
                    new Error("Access Denied. No Token Provided.")
                );
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            socket.user = decoded;

            next();
        } catch (error) {
            console.error(
                "Socket Authentication Error:",
                error.message
            );

            next(new Error("Invalid or Expired Token"));
        }
    });

    io.on("connection", (socket) => {
        const userId = socket.user.id.toString();

        console.log("Socket Connected:", socket.id, "User:", userId);

        socket.on("joinShow", ({ scheduleId, theaterId, timeSlot }) => {
            try {
                if (!scheduleId || !theaterId || !timeSlot) {
                    return;
                }

                const roomId = getShowRoomId(
                    scheduleId,
                    theaterId,
                    timeSlot
                );

                socket.join(roomId);

                const lockedSeats = getActiveLockedSeats(
                    scheduleId,
                    theaterId,
                    timeSlot
                );

                socket.emit("seatLocksSnapshot", {
                    roomId,
                    lockedSeats,
                });
            } catch (error) {
                console.error("Join Show Error:", error.message);
            }
        });

        socket.on("lockSeat", async ({ scheduleId, theaterId, timeSlot, seatLabel }) => {
            try {
                if (!scheduleId || !theaterId || !timeSlot || !seatLabel) {
                    return;
                }

                const cleanSeat = String(seatLabel).trim();
                const roomId = getShowRoomId(
                    scheduleId,
                    theaterId,
                    timeSlot
                );

                pruneExpiredLocks(roomId);

                const roomLocks = getOrCreateRoomLocks(roomId);
                const existingLock = roomLocks.get(cleanSeat);

                if (
                    existingLock &&
                    existingLock.userId !== userId &&
                    existingLock.expiresAt > Date.now()
                ) {
                    socket.emit("seatLockError", {
                        seatLabel: cleanSeat,
                        message: `Seat ${cleanSeat} is already held by another user.`,
                    });
                    return;
                }

                const alreadyBooked = await UserBooking.exists({
                    bookingType: "MOVIE",
                    bookMovieId: scheduleId,
                    theaterId,
                    timeSlot: String(timeSlot).trim(),
                    status: "CONFIRMED",
                    "seats.seatLabel": cleanSeat,
                });

                if (alreadyBooked) {
                    socket.emit("seatLockError", {
                        seatLabel: cleanSeat,
                        message: `Seat ${cleanSeat} is already booked.`,
                    });
                    return;
                }

                if (existingLock) {
                    clearTimeout(existingLock.timeoutId);
                }

                const expiresAt = Date.now() + SEAT_LOCK_DURATION_MS;

                const timeoutId = setTimeout(() => {
                    const currentRoomLocks = showSeatLocks.get(roomId);

                    if (!currentRoomLocks) {
                        return;
                    }

                    const currentLock = currentRoomLocks.get(cleanSeat);

                    if (currentLock && currentLock.expiresAt <= Date.now()) {
                        currentRoomLocks.delete(cleanSeat);

                        if (currentRoomLocks.size === 0) {
                            showSeatLocks.delete(roomId);
                        }

                        io.to(roomId).emit("seatUnlocked", {
                            seatLabel: cleanSeat,
                            reason: "expired",
                        });
                    }
                }, SEAT_LOCK_DURATION_MS);

                roomLocks.set(cleanSeat, {
                    userId,
                    expiresAt,
                    timeoutId,
                });

                io.to(roomId).emit("seatLocked", {
                    seatLabel: cleanSeat,
                    userId,
                    expiresAt,
                });
            } catch (error) {
                console.error("Lock Seat Error:", error.message);

                socket.emit("seatLockError", {
                    seatLabel,
                    message: "Failed to lock seat",
                });
            }
        });

        socket.on("unlockSeat", ({ scheduleId, theaterId, timeSlot, seatLabel }) => {
            try {
                if (!scheduleId || !theaterId || !timeSlot || !seatLabel) {
                    return;
                }

                const cleanSeat = String(seatLabel).trim();
                const roomId = getShowRoomId(
                    scheduleId,
                    theaterId,
                    timeSlot
                );

                const roomLocks = showSeatLocks.get(roomId);

                if (!roomLocks) {
                    return;
                }

                const existingLock = roomLocks.get(cleanSeat);

                if (!existingLock || existingLock.userId !== userId) {
                    return;
                }

                clearTimeout(existingLock.timeoutId);
                roomLocks.delete(cleanSeat);

                if (roomLocks.size === 0) {
                    showSeatLocks.delete(roomId);
                }

                io.to(roomId).emit("seatUnlocked", {
                    seatLabel: cleanSeat,
                    reason: "released",
                });
            } catch (error) {
                console.error("Unlock Seat Error:", error.message);
            }
        });

        socket.on("joinEvent", ({ eventId }) => {
            try {
                if (!eventId) {
                    return;
                }

                const roomId = getEventRoomId(eventId);
                socket.join(roomId);

                const totalLockedTickets = getEventLockedTicketCount(eventId);
                const myHold = getEventUserLock(eventId, userId);

                socket.emit("eventLocksSnapshot", {
                    eventId: String(eventId),
                    totalLockedTickets,
                    myHold,
                });
            } catch (error) {
                console.error("Join Event Error:", error.message);
            }
        });

        socket.on("lockEventTickets", async ({ eventId, ticketCount }) => {
            try {
                if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) {
                    return;
                }

                const qty = Number(ticketCount);

                if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
                    socket.emit("eventLockError", {
                        message: "Please select between 1 and 10 tickets.",
                    });
                    return;
                }

                const event = await ManagementEvent.findById(eventId);

                if (!event) {
                    socket.emit("eventLockError", {
                        message: "Event not found.",
                    });
                    return;
                }

                const bookedAgg = await UserBooking.aggregate([
                    {
                        $match: {
                            bookingType: "EVENT",
                            eventId: new mongoose.Types.ObjectId(eventId),
                            status: "CONFIRMED",
                        },
                    },
                    {
                        $group: {
                            _id: null,
                            total: { $sum: "$ticketCount" },
                        },
                    },
                ]);

                const bookedTickets = Number(bookedAgg[0]?.total || 0);
                const lockedByOthers = getEventLockedTicketCount(
                    eventId,
                    userId
                );
                const available = Math.max(
                    0,
                    Number(event.totalTickets || 0) -
                        bookedTickets -
                        lockedByOthers
                );

                if (qty > available) {
                    socket.emit("eventLockError", {
                        message:
                            available === 0
                                ? "All remaining tickets are currently held by other users."
                                : `Only ${available} ticket(s) available to hold right now.`,
                    });
                    return;
                }

                const roomId = getEventRoomId(eventId);
                const roomLocks = getOrCreateEventLocks(roomId);
                const existingLock = roomLocks.get(userId);

                if (existingLock) {
                    clearTimeout(existingLock.timeoutId);
                }

                const expiresAt = Date.now() + SEAT_LOCK_DURATION_MS;

                const timeoutId = setTimeout(() => {
                    const currentRoomLocks = eventTicketLocks.get(roomId);

                    if (!currentRoomLocks) {
                        return;
                    }

                    const currentLock = currentRoomLocks.get(userId);

                    if (currentLock && currentLock.expiresAt <= Date.now()) {
                        currentRoomLocks.delete(userId);

                        if (currentRoomLocks.size === 0) {
                            eventTicketLocks.delete(roomId);
                        }

                        io.to(roomId).emit("eventLockUpdated", {
                            eventId: String(eventId),
                            userId,
                            ticketCount: 0,
                            expiresAt: null,
                            reason: "expired",
                            totalLockedTickets:
                                getEventLockedTicketCount(eventId),
                        });
                    }
                }, SEAT_LOCK_DURATION_MS);

                roomLocks.set(userId, {
                    ticketCount: qty,
                    expiresAt,
                    timeoutId,
                });

                io.to(roomId).emit("eventLockUpdated", {
                    eventId: String(eventId),
                    userId,
                    ticketCount: qty,
                    expiresAt,
                    reason: "locked",
                    totalLockedTickets: getEventLockedTicketCount(eventId),
                });
            } catch (error) {
                console.error("Lock Event Tickets Error:", error.message);

                socket.emit("eventLockError", {
                    message: "Failed to hold event tickets.",
                });
            }
        });

        socket.on("unlockEventTickets", ({ eventId }) => {
            try {
                if (!eventId) {
                    return;
                }

                const roomId = getEventRoomId(eventId);
                const roomLocks = eventTicketLocks.get(roomId);

                if (!roomLocks) {
                    return;
                }

                const existingLock = roomLocks.get(userId);

                if (!existingLock) {
                    return;
                }

                clearTimeout(existingLock.timeoutId);
                roomLocks.delete(userId);

                if (roomLocks.size === 0) {
                    eventTicketLocks.delete(roomId);
                }

                io.to(roomId).emit("eventLockUpdated", {
                    eventId: String(eventId),
                    userId,
                    ticketCount: 0,
                    expiresAt: null,
                    reason: "released",
                    totalLockedTickets: getEventLockedTicketCount(eventId),
                });
            } catch (error) {
                console.error("Unlock Event Tickets Error:", error.message);
            }
        });

        socket.on("disconnect", () => {
            console.log(
                "Socket Disconnected:",
                socket.id,
                "User:",
                userId
            );
        });
    });

    return io;
};
