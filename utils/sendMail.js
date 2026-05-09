const nodemailer = require("nodemailer");

const mailPort = Number(process.env.MAIL_PORT || 465);
const mailSecure =
  String(process.env.MAIL_SECURE || "true").toLowerCase() === "true";

if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
  console.error("❌ EMAIL CONFIG ERROR: MAIL_USER or MAIL_PASS missing");
  console.error("MAIL_USER:", process.env.MAIL_USER ? "✓ Set" : "✗ Missing");
  console.error("MAIL_PASS:", process.env.MAIL_PASS ? "✓ Set" : "✗ Missing");
}

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || "smtp.gmail.com",
  port: mailPort,
  secure: mailSecure,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
  connectionTimeout: 15000,
  greetingTimeout: 15000,
  socketTimeout: 20000,
});

transporter.verify((error) => {
  if (error) {
    console.error("❌ Email transporter verification failed:", error.message);
    console.error("Check MAIL_USER, MAIL_PASS, MAIL_HOST, MAIL_PORT, MAIL_SECURE");
  } else {
    console.log("✅ Email transporter verified and ready");
  }
});

const getFromAddress = () => {
  const fromEmail = (process.env.MAIL_FROM_EMAIL || process.env.MAIL_USER || "").trim();
  const fromName = (process.env.MAIL_FROM_NAME || "Blackmont Website").trim();

  return `"${fromName}" <${fromEmail}>`;
};

const sendMail = async ({
  to,
  subject,
  html,
  text,
  replyTo,
  headers,
  attachments,
}) => {
  if (!process.env.MAIL_USER || !process.env.MAIL_PASS) {
    throw new Error("MAIL_USER or MAIL_PASS missing in environment variables");
  }

  if (!to) {
    throw new Error("Receiver email is missing");
  }

  try {
    const result = await transporter.sendMail({
      from: getFromAddress(),
      to,
      subject,
      html,
      text,
      replyTo,
      headers,
      attachments,
    });

    console.log(`✅ Email sent successfully to ${to}`);
    return result;
  } catch (error) {
    console.error(`❌ Failed to send email to ${to}:`, error.message);
    throw error;
  }
};

module.exports = sendMail;