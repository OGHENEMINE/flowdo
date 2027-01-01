interface EmailVerifyTemplateProps {
  firstname: string;
  verifyUrl: string;
}

export const emailVerifyTemplate = ({
  firstname,
  verifyUrl,
}: EmailVerifyTemplateProps): { html: string; text: string } => {
  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; color: #1f2937;">
      <h1 style="font-size: 20px; margin: 0 0 16px;">Verify your email</h1>
      <p style="font-size: 14px; line-height: 1.6; margin: 0 0 24px;">
        Hi ${firstname}, thanks for signing up for Flowdo. Please confirm this is your email address by clicking the button below.
      </p>
      <a
        href="${verifyUrl}"
        style="display: inline-block; background-color: #4f46e5; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 600; padding: 12px 20px; border-radius: 6px;"
      >
        Verify email
      </a>
      <p style="font-size: 12px; line-height: 1.6; color: #6b7280; margin: 24px 0 0;">
        This link expires in 24 hours. If you didn't create a Flowdo account, you can safely ignore this email.
      </p>
    </div>
  `;

  const text = `Hi ${firstname}, verify your Flowdo email address: ${verifyUrl} (this link expires in 24 hours)`;

  return { html, text };
};

export default emailVerifyTemplate;
