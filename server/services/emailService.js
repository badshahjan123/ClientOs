const { Resend } = require('resend');

exports.sendInviteEmail = async (email, role, businessName, acceptUrl) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey.includes('your_api_key')) {
    console.log(`[Email Service Simulation] RESEND_API_KEY is not configured. Invitation email simulation to ${email} (Role: ${role}, Business: ${businessName}, Link: ${acceptUrl})`);
    return { simulated: true };
  }

  const resend = new Resend(apiKey);

  try {
    const data = await resend.emails.send({
      from: 'ClientOS Onboarding <onboarding@resend.dev>',
      to: [email],
      subject: `Join ${businessName || 'Workspace'} on ClientOS`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 500px; margin: 40px auto; padding: 30px; border: 1px solid #e4e4e7; border-radius: 16px; background-color: #ffffff; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
          <div style="text-align: center; margin-bottom: 24px;">
            <h2 style="color: #6366f1; margin: 0; font-size: 24px; font-weight: 800; tracking: -0.025em;">ClientOS</h2>
            <p style="font-size: 13px; color: #71717a; margin-top: 4px;">Agency Workspace & Client Portals</p>
          </div>
          <hr style="border: 0; border-top: 1px solid #e4e4e7; margin: 24px 0;" />
          <p style="font-size: 14px; color: #27272a; line-height: 1.6;">You have been invited to join the <strong>${businessName || 'Workspace'}</strong> workspace as a <strong>${role}</strong>.</p>
          <p style="font-size: 14px; color: #27272a; line-height: 1.6; margin-top: 12px;">Click the secure link below to accept your invitation, activate your account, and set up your personal password:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${acceptUrl || 'https://clientos.net/login'}" style="display: inline-block; background-color: #6366f1; color: #ffffff; font-weight: 700; font-size: 14px; text-decoration: none; padding: 14px 30px; border-radius: 12px; transition: all 0.2s; box-shadow: 0 4px 6px -1px rgba(99, 102, 241, 0.2);">Accept Invitation</a>
          </div>
          <p style="font-size: 11px; color: #71717a; line-height: 1.6; word-break: break-all; text-align: center; background-color: #f4f4f5; padding: 10px; border-radius: 8px;">
            If the button doesn't work, copy this link: <br/> ${acceptUrl}
          </p>
          <hr style="border: 0; border-top: 1px solid #e4e4e7; margin: 30px 0;" />
          <p style="font-size: 11px; color: #71717a; text-align: center; line-height: 1.5; margin: 0;">This is an automated invitation from your workspace admin. This link will expire in 24 hours.</p>
        </div>
      `
    });

    console.log(`[Email Service] Invite email successfully sent to ${email}`);
    return data;
  } catch (error) {
    console.error(`[Email Service Error] Failed sending invite email to ${email}:`, error.message);
    throw error;
  }
};

exports.sendResetPasswordEmail = async (email, resetUrl) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey.includes('your_api_key')) {
    console.log(`[Email Service Simulation] RESEND_API_KEY is not configured. Password recovery email simulation to ${email} (URL: ${resetUrl})`);
    return { simulated: true };
  }

  const resend = new Resend(apiKey);

  try {
    const data = await resend.emails.send({
      from: 'ClientOS Security <onboarding@resend.dev>',
      to: [email],
      subject: 'Reset Your ClientOS Password',
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 500px; margin: 40px auto; padding: 30px; border: 1px solid #e4e4e7; border-radius: 16px; background-color: #ffffff; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
          <div style="text-align: center; margin-bottom: 24px;">
            <h2 style="color: #6366f1; margin: 0; font-size: 24px; font-weight: 800; tracking: -0.025em;">ClientOS</h2>
            <p style="font-size: 13px; color: #71717a; margin-top: 4px;">Security & Password Recovery</p>
          </div>
          <hr style="border: 0; border-top: 1px solid #e4e4e7; margin: 24px 0;" />
          <p style="font-size: 14px; color: #27272a; line-height: 1.6;">We received a request to reset the password for your ClientOS account.</p>
          <p style="font-size: 14px; color: #27272a; line-height: 1.6; margin-top: 12px;">Click the secure button below to choose a new password. This recovery link will expire in 1 hour:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl || 'https://clientos.net/reset-password'}" style="display: inline-block; background-color: #18181b; color: #ffffff; font-weight: 700; font-size: 14px; text-decoration: none; padding: 14px 32px; border-radius: 12px; transition: all 0.2s;">Reset Password</a>
          </div>
          <p style="font-size: 12px; color: #71717a; line-height: 1.6; margin-top: 20px;">If the button above does not work, copy and paste this link into your browser:</p>
          <p style="font-size: 12px; color: #6366f1; word-break: break-all; font-family: monospace;">${resetUrl}</p>
          <hr style="border: 0; border-top: 1px solid #e4e4e7; margin: 30px 0;" />
          <p style="font-size: 11px; color: #71717a; text-align: center; line-height: 1.5; margin: 0;">If you did not request a password reset, no further action is required and you can safely ignore this email.</p>
        </div>
      `
    });

    console.log(`[Email Service] Password reset email successfully sent to ${email}`);
    return data;
  } catch (error) {
    console.error(`[Email Service Error] Failed sending password reset email to ${email}:`, error.message);
    throw error;
  }
};
