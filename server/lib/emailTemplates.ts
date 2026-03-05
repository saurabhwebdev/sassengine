const baseLayout = (content: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background-color: #f4f4f5; }
    .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
    .card { background: #ffffff; border-radius: 8px; padding: 40px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .header { text-align: center; margin-bottom: 30px; }
    .header h1 { color: #3b82f6; font-size: 24px; margin: 0; }
    .content { color: #374151; font-size: 16px; line-height: 1.6; }
    .button { display: inline-block; background: #3b82f6; color: #ffffff !important; padding: 12px 30px; border-radius: 6px; text-decoration: none; font-weight: 600; margin: 20px 0; }
    .footer { text-align: center; margin-top: 30px; color: #9ca3af; font-size: 12px; }
    .code { background: #f3f4f6; padding: 8px 16px; border-radius: 4px; font-family: monospace; font-size: 18px; letter-spacing: 2px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="header">
        <h1>{{appName}}</h1>
      </div>
      <div class="content">
        ${content}
      </div>
    </div>
    <div class="footer">
      <p>&copy; {{appName}}. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;

export const emailTemplates = {
  welcome: baseLayout(`
    <h2>Welcome, {{name}}! 🎉</h2>
    <p>Thanks for signing up for <strong>{{appName}}</strong>. We're excited to have you on board.</p>
    <p>Get started by setting up your organization:</p>
    <p style="text-align: center;">
      <a href="{{appUrl}}/dashboard" class="button">Go to Dashboard</a>
    </p>
    <p>If you have any questions, just reply to this email.</p>
  `),

  resetPassword: baseLayout(`
    <h2>Reset Your Password</h2>
    <p>Hi {{name}},</p>
    <p>We received a request to reset your password. Click the button below to set a new password:</p>
    <p style="text-align: center;">
      <a href="{{resetUrl}}" class="button">Reset Password</a>
    </p>
    <p>This link will expire in <strong>1 hour</strong>.</p>
    <p>If you didn't request this, you can safely ignore this email.</p>
  `),

  invite: baseLayout(`
    <h2>You've Been Invited!</h2>
    <p>Hi there,</p>
    <p><strong>{{inviterName}}</strong> has invited you to join <strong>{{orgName}}</strong> on {{appName}}.</p>
    <p>Your role: <strong>{{role}}</strong></p>
    <p style="text-align: center;">
      <a href="{{inviteUrl}}" class="button">Accept Invitation</a>
    </p>
    <p>This invitation expires in <strong>7 days</strong>.</p>
  `),

  verifyEmail: baseLayout(`
    <h2>Verify Your Email</h2>
    <p>Hi {{name}},</p>
    <p>Please verify your email address by clicking the button below:</p>
    <p style="text-align: center;">
      <a href="{{verifyUrl}}" class="button">Verify Email</a>
    </p>
    <p>If you didn't create an account, you can ignore this email.</p>
  `),

  notification: baseLayout(`
    <h2>{{title}}</h2>
    <p>Hi {{name}},</p>
    <p>{{message}}</p>
    {{#if actionUrl}}
    <p style="text-align: center;">
      <a href="{{actionUrl}}" class="button">View Details</a>
    </p>
    {{/if}}
  `),

  orgCreated: baseLayout(`
    <h2>Organization Created 🏢</h2>
    <p>Hi {{name}},</p>
    <p>Your organization <strong>{{orgName}}</strong> has been created successfully!</p>
    <p>You can now invite team members and start collaborating.</p>
    <p style="text-align: center;">
      <a href="{{appUrl}}/dashboard" class="button">Go to Dashboard</a>
    </p>
  `),
};
