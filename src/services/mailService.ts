import nodemailer, { Transporter } from "nodemailer";

interface SendMailOptions {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
}

interface BookingNotificationData {
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  message?: string;
}

class MailService {
  private transporter: Transporter | null = null;
  private readonly from: string;

  constructor() {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const secure = process.env.SMTP_SECURE === "true";

    this.from = process.env.SMTP_FROM || user || "no-reply@localhost";

    if (!host || !user || !pass) {
      console.warn(
        "SMTP is not configured. Email notifications will be skipped."
      );
      return;
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass,
      },
    });
  }

  async sendMail(options: SendMailOptions): Promise<void> {
    if (!this.transporter) return;

    try {
      await this.transporter.sendMail({
        from: this.from,
        ...options,
      });
    } catch (error) {
      console.error("Failed to send email notification", error);
    }
  }

  async sendNewPostNotification(
    to: string,
    artistName: string,
    postTitle: string,
    postUrl: string
  ): Promise<void> {
    await this.sendMail({
      to,
      subject: `Новий пост від ${artistName}`,
      text: `${artistName} опублікував(ла) новий пост: "${postTitle}". Читати: ${postUrl}`,
      html: `
        <p>${artistName} опублікував(ла) новий пост:</p>
        <h2>${postTitle}</h2>
        <p><a href="${postUrl}">Читати пост</a></p>
      `,
    });
  }

  async sendBookingNotification(
    to: string,
    booking: BookingNotificationData
  ): Promise<void> {
    const phoneLine = booking.clientPhone
      ? `Телефон: ${booking.clientPhone}\n`
      : "";
    const messageLine = booking.message
      ? `Повідомлення: ${booking.message}\n`
      : "";

    await this.sendMail({
      to,
      subject: "Новий запис на консультацію",
      text:
        `Ви отримали новий запис на консультацію.\n\n` +
        `Ім'я: ${booking.clientName}\n` +
        `Email: ${booking.clientEmail}\n` +
        phoneLine +
        messageLine,
      html: `
        <p>Ви отримали новий запис на консультацію.</p>
        <ul>
          <li><strong>Ім'я:</strong> ${booking.clientName}</li>
          <li><strong>Email:</strong> ${booking.clientEmail}</li>
          ${booking.clientPhone ? `<li><strong>Телефон:</strong> ${booking.clientPhone}</li>` : ""}
          ${booking.message ? `<li><strong>Повідомлення:</strong> ${booking.message}</li>` : ""}
        </ul>
      `,
    });
  }
}

export default MailService;
