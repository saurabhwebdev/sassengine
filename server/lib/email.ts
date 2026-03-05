import nodemailer from "nodemailer";
import Handlebars from "handlebars";
import { emailTemplates } from "./emailTemplates";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.mailtrap.io",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  },
});

interface SendEmailOptions {
  to: string;
  subject: string;
  template: keyof typeof emailTemplates;
  data: Record<string, string>;
}

export async function sendEmail({ to, subject, template, data }: SendEmailOptions) {
  const htmlTemplate = emailTemplates[template];
  if (!htmlTemplate) {
    throw new Error(`Email template "${template}" not found`);
  }

  const compiled = Handlebars.compile(htmlTemplate);
  const html = compiled({
    ...data,
    appName: process.env.VITE_APP_NAME || "SaaSEngine",
    appUrl: process.env.VITE_APP_URL || "http://localhost:5173",
  });

  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || `"${process.env.VITE_APP_NAME || "SaaSEngine"}" <noreply@sassengine.com>`,
    to,
    subject,
    html,
  });

  console.log("Email sent:", info.messageId);
  return info;
}
