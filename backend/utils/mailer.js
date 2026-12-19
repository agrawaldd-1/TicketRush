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
    auth: { user, pass },
  });
};

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!to || !String(to).trim()) {
    return { sent: false, reason: "No recipient email provided" };
  }

  const transporter = createTransporter();
  if (!transporter) {
    console.warn("SMTP credentials missing in .env; skipping email to:", to);
    return { sent: false, reason: "SMTP not configured" };
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to: String(to).trim(),
      subject,
      text: text || "",
      html: html || text || "",
    });
    return { sent: true, messageId: info.messageId };
  } catch (error) {
    console.error("sendEmail error:", error.message);
    return { sent: false, reason: error.message };
  }
};
