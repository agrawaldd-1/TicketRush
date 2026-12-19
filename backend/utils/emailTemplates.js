export const buildMovieBookingEmail = ({
  movieTitle,
  posterUrl,
  movieCategory,
  movieFormat,
  bookDate,
  dayType,
  specialDayLabel,
  theaterRows,
}) => {
  const formattedDate = new Date(bookDate).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const rowsHtml = theaterRows
    .map(
      (row) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e5d5bc;font-weight:600;color:#3B271D;">${row.theaterName}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5d5bc;color:#7A5A44;text-transform:capitalize;">${row.city || "N/A"}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5d5bc;color:#3B271D;">${row.assignedScreen}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5d5bc;color:#3B271D;">${row.timeSlots.join(", ")}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5d5bc;font-weight:700;color:#3B271D;">₹${row.finalPrice}</td>
      </tr>`
    )
    .join("");

  return `
  <div style="font-family:Segoe UI,Arial,sans-serif;background:#FFFAF1;padding:24px;color:#3B271D;">
    <div style="max-width:680px;margin:0 auto;background:#FFFFFF;border:1px solid #C0A891;border-radius:16px;overflow:hidden;">
      <div style="background:#3B271D;color:#FFFAF1;padding:20px 24px;">
        <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#EFE0BB;">TicketRush Management</p>
        <h1 style="margin:6px 0 0;font-size:22px;">Movie Release Scheduled: ${movieTitle}</h1>
      </div>

      <div style="padding:24px;">
        ${
          posterUrl
            ? `<div style="margin-bottom:20px;text-align:center;">
                 <img src="${posterUrl}" alt="${movieTitle}" style="max-height:280px;border-radius:12px;border:1px solid #C0A891;" />
               </div>`
            : ""
        }

        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;background:#FFFAF1;border:1px solid #EFE0BB;border-radius:10px;">
          <tr>
            <td style="padding:10px 14px;font-size:13px;color:#7A5A44;"><strong>Movie:</strong> ${movieTitle}</td>
            <td style="padding:10px 14px;font-size:13px;color:#7A5A44;"><strong>Format:</strong> ${movieFormat} (${movieCategory})</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;font-size:13px;color:#7A5A44;"><strong>Show Date:</strong> ${formattedDate}</td>
            <td style="padding:10px 14px;font-size:13px;color:#7A5A44;"><strong>Day Type:</strong> ${dayType}${specialDayLabel ? ` (${specialDayLabel})` : ""}</td>
          </tr>
        </table>

        <h3 style="margin:0 0 10px;font-size:15px;color:#3B271D;">Assigned Screen, Time Slots & Pricing</h3>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead>
            <tr style="background:#EFE0BB;color:#3B271D;text-align:left;">
              <th style="padding:10px 12px;">Theater</th>
              <th style="padding:10px 12px;">City</th>
              <th style="padding:10px 12px;">Screen</th>
              <th style="padding:10px 12px;">Time Slots</th>
              <th style="padding:10px 12px;">Ticket Price</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <p style="margin:22px 0 0;font-size:12px;color:#7A5A44;">
          Regards,<br/><strong>TicketRush Management</strong>
        </p>
      </div>
    </div>
  </div>`;
};

export const buildEventBookingEmail = ({ event }) => {
  const formattedDate = new Date(event.eventDate).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return `
  <div style="font-family:Segoe UI,Arial,sans-serif;background:#FFFAF1;padding:24px;color:#3B271D;">
    <div style="max-width:620px;margin:0 auto;background:#FFFFFF;border:1px solid #C0A891;border-radius:16px;overflow:hidden;">
      <div style="background:#3B271D;color:#FFFAF1;padding:20px 24px;">
        <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#EFE0BB;">TicketRush Management</p>
        <h1 style="margin:6px 0 0;font-size:22px;">Event Booked: ${event.eventTitle}</h1>
      </div>

      <div style="padding:24px;">
        ${
          event.posterUrl
            ? `<div style="margin-bottom:20px;text-align:center;">
                 <img src="${event.posterUrl}" alt="${event.eventTitle}" style="max-height:280px;border-radius:12px;border:1px solid #C0A891;" />
               </div>`
            : ""
        }

        <table style="width:100%;border-collapse:collapse;font-size:13px;background:#FFFAF1;border:1px solid #EFE0BB;">
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #EFE0BB;color:#7A5A44;"><strong>Event Title</strong></td>
            <td style="padding:10px 14px;border-bottom:1px solid #EFE0BB;font-weight:700;color:#3B271D;">${event.eventTitle}</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #EFE0BB;color:#7A5A44;"><strong>Event Type</strong></td>
            <td style="padding:10px 14px;border-bottom:1px solid #EFE0BB;color:#3B271D;">${event.eventType}</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #EFE0BB;color:#7A5A44;"><strong>Venue & City</strong></td>
            <td style="padding:10px 14px;border-bottom:1px solid #EFE0BB;color:#3B271D;text-transform:capitalize;">${event.venue}, ${event.city}</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #EFE0BB;color:#7A5A44;"><strong>Event Date</strong></td>
            <td style="padding:10px 14px;border-bottom:1px solid #EFE0BB;color:#3B271D;">${formattedDate}</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #EFE0BB;color:#7A5A44;"><strong>Ticket Price</strong></td>
            <td style="padding:10px 14px;border-bottom:1px solid #EFE0BB;font-weight:700;color:#3B271D;">₹${event.eventPrice}</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;color:#7A5A44;"><strong>Total Tickets</strong></td>
            <td style="padding:10px 14px;font-weight:700;color:#3B271D;">${event.totalTickets}</td>
          </tr>
        </table>

        <p style="margin:22px 0 0;font-size:12px;color:#7A5A44;">
          Regards,<br/><strong>TicketRush Management</strong>
        </p>
      </div>
    </div>
  </div>`;
};
