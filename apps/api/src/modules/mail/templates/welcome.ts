export interface WelcomeEmailProps {
  name: string;
  loginUrl: string;
}

export function welcomeEmailHtml({ name, loginUrl }: WelcomeEmailProps): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
    .button { display: inline-block; background: #0070f3; color: #fff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 500; }
    .footer { margin-top: 32px; font-size: 12px; color: #888; }
  </style>
</head>
<body>
  <h1>Welcome, ${name}!</h1>
  <p>Thanks for signing up. Your account is ready to use.</p>
  <p>
    <a href="${loginUrl}" class="button">Go to Dashboard</a>
  </p>
  <div class="footer">
    <p>If you didn't create this account, you can safely ignore this email.</p>
  </div>
</body>
</html>
  `.trim();
}

export function welcomeEmailText({ name, loginUrl }: WelcomeEmailProps): string {
  return `Welcome, ${name}!\n\nThanks for signing up. Your account is ready.\n\nGo to Dashboard: ${loginUrl}\n\nIf you didn't create this account, you can safely ignore this email.`;
}
