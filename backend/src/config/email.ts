import { Resend } from "resend";
import logger from "@/config/logger.js";
import { AppError } from "@/errors/app.error.js";

const resend = new Resend(process.env.RESEND_API_KEY);

interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

export const sendEmail = async ({
  to,
  subject,
  html,
  text,
}: SendEmailOptions): Promise<string> => {
  if (!process.env.RESEND_API_KEY)
    throw new AppError("RESEND_API_KEY is not defined");

  const from = process.env.EMAIL_FROM;
  if (!from) throw new AppError("EMAIL_FROM is not defined");

  const { data, error } = await resend.emails.send({
    from,
    to,
    subject,
    html,
    ...(text ? { text } : {}),
  });

  if (error) {
    logger.error({ to, subject, error }, "Failed to send email");
    throw new AppError(`Failed to send email: ${error.message}`);
  }

  logger.info({ to, subject, emailId: data.id }, "Email sent");
  return data.id;
};

export default sendEmail;
