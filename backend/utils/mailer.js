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
