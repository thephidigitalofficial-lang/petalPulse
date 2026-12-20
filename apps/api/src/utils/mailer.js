const nodemailer = require('nodemailer');

// const zohoMail = "Team@petalpulse.in"
// const zohoPass = "f2Njqcf#"
// const host = "smtp.zoho.com"

const zohoMail = "Petalpulse.official@gmail.com"
const zohoPass = "xwwk ozug ljxs fexs"
const host = "smtp.gmail.com"

const transporter = nodemailer.createTransport({
  host: host,
  port: 465,
  secure: true,
  auth: {
    user: zohoMail,
    pass: zohoPass,
  },
});

const otpEmailTemplate = (otp) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Your OTP Code</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6e8;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6e8;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.07);">

          <!-- Header -->
          <tr>
            <td align="center" style="background:linear-gradient(135deg,#92A31F,#6e7d16);padding:36px 40px 28px;">
              <h1 style="margin:10px 0 0;color:#ffffff;font-size:24px;font-weight:700;letter-spacing:1px;">Petal Pulse</h1>
              <p style="margin:4px 0 0;color:rgba(255,255,255,0.8);font-size:13px;letter-spacing:0.5px;">Verify your identity</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 48px 32px;">
              <p style="margin:0 0 8px;color:#555;font-size:15px;">Hello,</p>
              <p style="margin:0 0 28px;color:#555;font-size:15px;line-height:1.6;">
                Use the one-time code below to complete your verification. This code is valid for <strong>10 minutes</strong>.
              </p>

              <!-- OTP Box -->
              <div style="background:#f4f6e8;border:2px dashed #92A31F;border-radius:12px;padding:24px 16px;text-align:center;margin-bottom:28px;">
                <p style="margin:0 0 6px;color:#999;font-size:12px;text-transform:uppercase;letter-spacing:2px;">Your OTP Code</p>
                <div style="font-size:42px;font-weight:800;letter-spacing:10px;color:#92A31F;font-family:'Courier New',monospace;">${otp}</div>
              </div>

              <p style="margin:0;color:#999;font-size:13px;line-height:1.6;">
                If you didn't request this code, you can safely ignore this email. Never share your OTP with anyone.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f4f6e8;padding:20px 48px;border-top:1px solid #dde5a0;text-align:center;">
              <p style="margin:0;color:#bbb;font-size:12px;">© ${new Date().getFullYear()} PetalPulse. All rights reserved.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const sendOtpEmail = async (toEmail, otp) => {
  console.log("otp", otp);
  await transporter.sendMail({
    from: `"PetalPulse" <${zohoMail}>`,
    to: toEmail,
    subject: 'Your PetalPulse OTP Code',
    text: `Your OTP is: ${otp}. It expires in 10 minutes.`,
    html: otpEmailTemplate(otp),
  });
};

const resetPasswordEmailTemplate = (resetUrl) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Reset Your Password</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6e8;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6e8;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.07);">

          <!-- Header -->
          <tr>
            <td align="center" style="background:linear-gradient(135deg,#92A31F,#6e7d16);padding:36px 40px 28px;">
              <h1 style="margin:10px 0 0;color:#ffffff;font-size:24px;font-weight:700;letter-spacing:1px;">Petal Pulse</h1>
              <p style="margin:4px 0 0;color:rgba(255,255,255,0.8);font-size:13px;letter-spacing:0.5px;">Reset your password</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 48px 32px;">
              <p style="margin:0 0 8px;color:#555;font-size:15px;">Hello,</p>
              <p style="margin:0 0 28px;color:#555;font-size:15px;line-height:1.6;">
                We received a request to reset your PetalPulse account password. Click the button below to choose a new password. This link is valid for <strong>30 minutes</strong>.
              </p>

              <!-- CTA Button -->
              <div style="text-align:center;margin-bottom:28px;">
                <a href="${resetUrl}" style="display:inline-block;background:#92A31F;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;padding:14px 36px;border-radius:4px;">Reset Password</a>
              </div>

              <p style="margin:0 0 16px;color:#999;font-size:13px;line-height:1.6;">
                Or copy and paste this link into your browser:
              </p>
              <p style="margin:0 0 24px;word-break:break-all;">
                <a href="${resetUrl}" style="color:#92A31F;font-size:12px;">${resetUrl}</a>
              </p>

              <p style="margin:0;color:#999;font-size:13px;line-height:1.6;">
                If you didn't request a password reset, you can safely ignore this email. Your password will not be changed.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f4f6e8;padding:20px 48px;border-top:1px solid #dde5a0;text-align:center;">
              <p style="margin:0;color:#bbb;font-size:12px;">© ${new Date().getFullYear()} PetalPulse. All rights reserved.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const sendPasswordResetEmail = async (toEmail, resetUrl) => {
  await transporter.sendMail({
    from: `"PetalPulse" <${zohoMail}>`,
    to: toEmail,
    subject: 'Reset your PetalPulse password',
    text: `Reset your password by visiting: ${resetUrl}\n\nThis link expires in 30 minutes. If you didn't request this, ignore this email.`,
    html: resetPasswordEmailTemplate(resetUrl),
  });
};

module.exports = { sendOtpEmail, sendPasswordResetEmail };
