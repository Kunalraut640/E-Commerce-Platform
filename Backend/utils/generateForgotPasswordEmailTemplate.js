// utils/generateForgotPasswordEmailTemplate.js
export const generateEmailTemplate = (resetPasswordUrl, userName = "User") => {
  return `
    <div style="font-family: Arial; max-width: 600px; margin: auto; padding: 20px; background: #000; color: #fff;">
      <h2>Reset Your Password</h2>

      <p>Dear ${userName},</p>

      <p>You requested to reset your password. Click below:</p>

      <a href="${resetPasswordUrl}"
         style="padding: 12px 20px; background: white; color: black; display: inline-block;">
        Reset Password
      </a>

      <p>If you didn’t request this, ignore this email.</p>
    </div>
  `;
};
