import { Server } from "socket.io";
import jwt from "jsonwebtoken";

import { UserBooking } from "../models/UserBooking.js";
import { getShowRoomId } from "../utils/showRoomId.js";

const SEAT_LOCK_DURATION_MS = 5 * 60 * 1000;

// Map<roomId, Map<seatLabel, { userId, expiresAt, timeoutId }>>
const showSeatLocks = new Map();

let ioInstance = null;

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
