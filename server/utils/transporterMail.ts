import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.GOOGLE_APP_PASSWORD,
  },
});

export async function sendWaitlistEmail(payload: {
  toEmail: string;
  toName: string;
  clubName: string;
  date: string;
  startTime: string;
  endTime: string;
  waitlistId: number;
}) {
  const { toEmail, toName, clubName, date, startTime, endTime, waitlistId } = payload;

  const formattedDate = new Date(date).toLocaleDateString("ro-RO", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const acceptUrl = `${process.env.CLIENT_URL}/waitlist/${waitlistId}/accept`;

  await transporter.sendMail({
    from: `"Padel App" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `S-a eliberat un loc la ${clubName} pe ${formattedDate}`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Veste bună, ${toName}!</h2>
        <p>S-a eliberat un loc la <strong>${clubName}</strong> pentru intervalul solicitat:</p>
        <table style="border-collapse: collapse; margin: 16px 0;">
          <tr>
            <td style="padding: 4px 12px 4px 0; color: #666;">Data</td>
            <td><strong>${formattedDate}</strong></td>
          </tr>
          <tr>
            <td style="padding: 4px 12px 4px 0; color: #666;">Interval</td>
            <td><strong>${startTime} – ${endTime}</strong></td>
          </tr>
        </table>
        <p>Locul nu este rezervat automat — apasă butonul pentru a-l prelua.</p>
        <a href="${acceptUrl}" style="display:inline-block;margin-top:8px;padding:12px 24px;background:#16a34a;color:#fff;text-decoration:none;border-radius:6px;font-weight:600;">
          Rezervă acum
        </a>
        <p style="margin-top:24px;font-size:12px;color:#999;">
          Dacă nu mai ești interesat, poți ignora acest email.
        </p>
      </div>
    `,
  });
}