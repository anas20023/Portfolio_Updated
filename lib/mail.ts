import nodemailer from 'nodemailer';

export async function sendLeadNotification(lead: {
  name: string; email: string; subject: string; message: string;
}) {
  const { SMTP_USER: user, SMTP_PASS: pass } = process.env;
  if (!user || !pass) return false;
  const port = Number(process.env.SMTP_PORT) || 587;
  const from = process.env.SMTP_FROM || `"Portfolio CRM" <${user}>`;
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com', port, secure: port === 465,
    auth: { user, pass }, connectionTimeout: 5000, socketTimeout: 10000,
    disableFileAccess: true, disableUrlAccess: true,
  });
  try {
    await transport.sendMail({
      from, to: process.env.NOTIFICATION_RECEIVER_EMAIL || user, replyTo: lead.email,
      subject: '[Portfolio] ' + lead.subject,
      text: `From ${lead.name} <${lead.email}>\n\n${lead.message}`,
    });
    await transport.sendMail({
      from, to: lead.email, subject: 'Thanks for getting in touch',
      text: 'I received your portfolio inquiry and will review it shortly.\n\nAnas Ibn Belal',
    });
    return true;
  } catch {
    console.warn('Portfolio notification delivery incomplete. The inquiry is saved in the CRM.');
    return false;
  }
}
