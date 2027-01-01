import { prisma } from "@/config/db.js";
import { sendEmail } from "@/config/email.js";
import { AppError } from "@/errors/app.error.js";
import { generateEmailVerificationToken, hashToken } from "@/helpers/index.js";
import { emailVerifyTemplate } from "@/templates/emails/email-verify.js";

export const sendVerificationEmail = async (user: {
  id: string;
  email: string;
  firstname: string;
}) => {
  if (!process.env.FRONTEND_URL)
    throw new AppError("FRONTEND_URL is not defined");

  const rawToken = generateEmailVerificationToken({ userId: user.id });
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await prisma.emailVerificationToken.upsert({
    where: { userId: user.id },
    create: { userId: user.id, token: hashToken(rawToken), expiresAt },
    update: { token: hashToken(rawToken), expiresAt },
  });

  const verifyUrl = `${process.env.FRONTEND_URL}/auth/verify-email?token=${rawToken}`;
  const { html, text } = emailVerifyTemplate({
    firstname: user.firstname,
    verifyUrl,
  });

  await sendEmail({
    to: user.email,
    subject: "Verify your email",
    html,
    text,
  });
};
