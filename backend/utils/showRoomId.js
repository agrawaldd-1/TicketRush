export const getShowRoomId = (scheduleId, theaterId, timeSlot) => {
    return `show:${String(scheduleId).trim()}:${String(theaterId).trim()}:${String(timeSlot).trim()}`;
};

export const getEventRoomId = (eventId) => {
    return `event:${String(eventId).trim()}`;
};
