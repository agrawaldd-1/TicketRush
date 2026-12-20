export const getRowLabel = (index) => {
    let n = index;
    let label = "";

    while (n >= 0) {
        label = String.fromCharCode((n % 26) + 65) + label;
        n = Math.floor(n / 26) - 1;
    }

    return label;
};

export const buildTheaterSections = (schedule, theater, scheduledTheater) => {
    const multiplier = Number(schedule.priceMultiplier || 1.0);
    const fallbackBase = Number(
        scheduledTheater.basePrice || theater.averageMoviePrice || 200
    );

    let rawSections = Array.isArray(theater.seatSections)
        ? theater.seatSections
        : [];

    if (rawSections.length === 0) {
        const sectionCount = Math.max(
            1,
            Number(theater.noOfSeatArrangementsPerSection || 3)
        );
        const totalSeats = Math.max(10, Number(theater.noOfSeats || 120));
        const seatsPerSection = Math.ceil(totalSeats / sectionCount);
        const defaultNames = ["Regular", "Premium", "VIP", "Recliner", "Balcony"];

        rawSections = Array.from({ length: sectionCount }, (_, idx) => {
            const seatsPerRow = 12;
            const rows = Math.max(1, Math.ceil(seatsPerSection / seatsPerRow));

            return {
                sectionName: defaultNames[idx] || `Section ${idx + 1}`,
                arrangementType: (defaultNames[idx] || "REGULAR").toUpperCase(),
                rows,
                seatsPerRow,
                seatCount: rows * seatsPerRow,
                sectionPrice: Math.round(fallbackBase * (1 + idx * 0.25)),
            };
        });
    }

    let rowCursor = 0;

    return rawSections.map((sec) => {
        const rowCount = Math.max(1, Number(sec.rows || 4));
        const seatsPerRow = Math.max(1, Number(sec.seatsPerRow || 12));
        const baseSecPrice = Number(sec.sectionPrice || fallbackBase);
        const finalPrice = Math.round(baseSecPrice * multiplier);

        const rows = [];

        for (let r = 0; r < rowCount; r++) {
            const rowLabel = getRowLabel(rowCursor);
            rowCursor += 1;

            const seats = [];

            for (let s = 1; s <= seatsPerRow; s++) {
                seats.push({
                    seatLabel: `${rowLabel}${s}`,
                    number: s,
                });
            }

            rows.push({
                rowLabel,
                seats,
            });
        }

        return {
            sectionName: sec.sectionName,
            arrangementType: sec.arrangementType || "REGULAR",
            price: finalPrice,
            rowsCount: rowCount,
            seatsPerRow,
            totalSeats: rowCount * seatsPerRow,
            rows,
        };
    });
};

export const resolveSeatDetails = (sections, seatLabels) => {
    const seatMap = new Map();

    for (const sec of sections) {
        for (const row of sec.rows) {
            for (const seat of row.seats) {
                seatMap.set(seat.seatLabel, {
                    seatLabel: seat.seatLabel,
                    sectionName: sec.sectionName,
                    price: sec.price,
                });
            }
        }
    }

    const resolvedSeats = [];

    for (const rawLabel of seatLabels) {
        const label = String(rawLabel).trim();
        const found = seatMap.get(label);

        if (!found) {
            return { error: `Invalid seat selected: ${label}` };
        }

        resolvedSeats.push(found);
    }

    const totalAmount = resolvedSeats.reduce(
        (sum, seat) => sum + Number(seat.price || 0),
        0
    );

    return { resolvedSeats, totalAmount };
};
