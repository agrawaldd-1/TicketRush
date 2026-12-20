export const getShowRoomId = (scheduleId, theaterId, timeSlot) => {
    return `show:${String(scheduleId).trim()}:${String(theaterId).trim()}:${String(timeSlot).trim()}`;
};
