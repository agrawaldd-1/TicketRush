import nodemailer from "nodemailer";

const createTransporter = () => {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!host || !user || !pass) {
        return null;
    }

    return nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: {
            user,
            pass,
        },
    });
};

export const sendEmail = async ({
    to,
    cc = [],
    subject,
    html,
    text,
    attachments = [],
}) => {
    const toList = (Array.isArray(to) ? to : [to])
        .flatMap((email) => String(email || "").split(","))
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean);

    const ccList = (Array.isArray(cc) ? cc : [cc])
        .flatMap((email) => String(email || "").split(","))
        .map((email) => email.trim().toLowerCase())
        .filter((email) => email && !toList.includes(email));

    const uniqueTo = [...new Set(toList)];
    const uniqueCc = [...new Set(ccList)];

    if (uniqueTo.length === 0) {
        return {
            sent: false,
            reason: "No recipient email provided",
        };
    }

    const transporter = createTransporter();

    if (!transporter) {
        console.warn("SMTP credentials missing in .env; skipping email to:", uniqueTo);

        return {
            sent: false,
            reason: "SMTP not configured",
        };
    }

    try {
        const mailOptions = {
            from: process.env.EMAIL_FROM || process.env.SMTP_USER,
            to: uniqueTo.join(", "),
            subject,
            text: text || "",
            html: html || text || "",
        };

        if (uniqueCc.length > 0) {
            mailOptions.cc = uniqueCc.join(", ");
        }

        if (attachments.length > 0) {
            mailOptions.attachments = attachments;
        }

        const info = await transporter.sendMail(mailOptions);

        return {
            sent: true,
            messageId: info.messageId,
            to: uniqueTo,
            cc: uniqueCc,
        };
    } catch (error) {
        console.error("Send Email Error:", error.message);

        return {
            sent: false,
            reason: error.message,
        };
    }
};

export const sendTicketConfirmationEmail = async ({
    to,
    userName,
    booking,
    posterUrl = "",
    venue = "",
}) => {
    if (!to || !booking) {
        return {
            sent: false,
            reason: "Missing recipient or booking details",
        };
    }

    const isEvent = booking.bookingType === "EVENT";
    const title = isEvent ? booking.eventTitle : booking.movieTitle;
    const seatList = (booking.seats || [])
        .map((s) => `${s.seatLabel} (${s.sectionName})`)
        .join(", ");

    const formattedDate = booking.bookDate
        ? new Date(booking.bookDate).toLocaleDateString("en-IN", {
              weekday: "short",
              day: "numeric",
              month: "short",
              year: "numeric",
          })
        : "";

    const subject = `TicketRush: Your ticket is booked! (${booking.bookingCode})`;

    const text = [
        `Hello ${userName || "TicketRush User"},`,
        "",
        isEvent
            ? `Your ${booking.ticketCount} ticket(s) for "${title}" are confirmed!`
            : `Your ticket for "${title}" (${booking.movieFormat}) is confirmed!`,
        `Booking Code: ${booking.bookingCode}`,
        isEvent
            ? `Venue: ${venue || "Event Venue"} (${booking.city})`
            : `Theater: ${booking.theaterName} (${booking.city})`,
        isEvent
            ? `Event Date: ${formattedDate}`
            : `Screen & Slot: ${booking.screenNumber} | ${formattedDate} at ${booking.timeSlot}`,
        isEvent
            ? `Tickets: ${booking.ticketCount}`
            : `Seats: ${seatList}`,
        `Total Paid: ₹${booking.totalAmount}`,
        booking.razorpayPaymentId
            ? `Razorpay Payment ID: ${booking.razorpayPaymentId}`
            : "",
        "",
        "Enjoy your show!",
        "Regards, TicketRush Team",
    ]
        .filter(Boolean)
        .join("\n");

    const posterBlock = posterUrl
        ? `<div style="margin-bottom:16px;text-align:center;">
               <img src="${posterUrl}" alt="${title}" style="max-width:180px;border-radius:12px;border:1px solid #C0A891;" />
           </div>`
        : "";

    const html = `
        <div style="font-family:Arial,sans-serif;background:#FFFAF1;padding:24px;color:#3B271D;">
            <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #C0A891;border-radius:16px;padding:24px;">
                <h2 style="margin:0 0 6px;color:#3B271D;">Your Ticket Is Booked!</h2>
                <p style="margin:0 0 18px;color:#7A5A44;font-size:14px;">
                    Hello ${userName || "TicketRush User"}, your booking is confirmed.
                </p>
                ${posterBlock}
                <table style="width:100%;border-collapse:collapse;font-size:14px;background:#FFFAF1;border-radius:12px;">
                    <tr>
                        <td style="padding:10px 14px;color:#7A5A44;">Booking Code</td>
                        <td style="padding:10px 14px;font-weight:bold;text-align:right;">${booking.bookingCode}</td>
                    </tr>
                    <tr>
                        <td style="padding:10px 14px;color:#7A5A44;">${isEvent ? "Event" : "Movie"}</td>
                        <td style="padding:10px 14px;font-weight:bold;text-align:right;">${
                            isEvent ? title : `${title} (${booking.movieFormat})`
                        }</td>
                    </tr>
                    <tr>
                        <td style="padding:10px 14px;color:#7A5A44;">${isEvent ? "Venue" : "Theater"}</td>
                        <td style="padding:10px 14px;font-weight:bold;text-align:right;">${
                            isEvent ? `${venue || "Venue"}, ${booking.city}` : booking.theaterName
                        }</td>
                    </tr>
                    <tr>
                        <td style="padding:10px 14px;color:#7A5A44;">${isEvent ? "Event Date" : "Screen &amp; Showtime"}</td>
                        <td style="padding:10px 14px;font-weight:bold;text-align:right;">${
                            isEvent
                                ? formattedDate
                                : `${booking.screenNumber} · ${formattedDate} · ${booking.timeSlot}`
                        }</td>
                    </tr>
                    <tr>
                        <td style="padding:10px 14px;color:#7A5A44;">${isEvent ? "Tickets" : "Seats"}</td>
                        <td style="padding:10px 14px;font-weight:bold;text-align:right;">${
                            isEvent ? booking.ticketCount : seatList
                        }</td>
                    </tr>
                    <tr>
                        <td style="padding:10px 14px;color:#7A5A44;border-top:1px solid #C0A891;">Total Paid</td>
                        <td style="padding:10px 14px;font-weight:bold;font-size:16px;text-align:right;border-top:1px solid #C0A891;">&#8377;${booking.totalAmount}</td>
                    </tr>
                </table>
                ${
                    booking.razorpayPaymentId
                        ? `<p style="margin:14px 0 0;font-size:12px;color:#7A5A44;">Razorpay Payment ID: ${booking.razorpayPaymentId}</p>`
                        : ""
                }
                <p style="margin:18px 0 0;font-size:13px;color:#7A5A44;">
                    Enjoy your show!<br/>— TicketRush Team
                </p>
            </div>
        </div>
    `;

    return sendEmail({
        to,
        subject,
        text,
        html,
    });
};
