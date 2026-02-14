import { Resend } from 'resend';
import { OrderStatus } from '@prisma/client';

if (!process.env.RESEND_API_KEY) {
  throw new Error('RESEND_API_KEY is not set');
}

export const resend = new Resend(process.env.RESEND_API_KEY);

const EMAIL_FROM = process.env.EMAIL_FROM || 'orders@tagil.com';

export async function sendOrderConfirmation(
  to: string,
  orderNumber: string,
  trackingUrl: string,
  locale: 'en' | 'he' = 'en'
) {
  const subject = locale === 'he' ? `אישור הזמנה ${orderNumber}` : `Order Confirmation ${orderNumber}`;

  const html = locale === 'he' ? `
    <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1>תודה על ההזמנה!</h1>
      <p>מספר הזמנה שלך הוא: <strong>${orderNumber}</strong></p>
      <p>ניתן לעקוב אחר ההזמנה דרך הקישור הבא:</p>
      <a href="${trackingUrl}" style="display: inline-block; padding: 12px 24px; background-color: #f07021; color: white; text-decoration: none; border-radius: 8px; margin: 20px 0;">עקוב אחר ההזמנה</a>
      <p>נשלח לך עדכון כאשר ההזמנה תהיה מוכנה.</p>
      <p>בברכה,<br>תַּגִּיל</p>
    </div>
  ` : `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1>Thank you for your order!</h1>
      <p>Your order number is: <strong>${orderNumber}</strong></p>
      <p>You can track your order using the link below:</p>
      <a href="${trackingUrl}" style="display: inline-block; padding: 12px 24px; background-color: #f07021; color: white; text-decoration: none; border-radius: 8px; margin: 20px 0;">Track Order</a>
      <p>We'll send you an update when your order is ready.</p>
      <p>Best regards,<br>Tagil</p>
    </div>
  `;

  await resend.emails.send({
    from: EMAIL_FROM,
    to,
    subject,
    html,
  });
}

export async function sendOrderStatusUpdate(
  to: string,
  orderNumber: string,
  status: OrderStatus,
  trackingUrl: string,
  locale: 'en' | 'he' = 'en'
) {
  const statusMessages: Record<string, { en: string; he: string }> = {
    CONFIRMED: { en: 'Confirmed', he: 'אושרה' },
    IN_PROGRESS: { en: 'In Progress', he: 'בהכנה' },
    READY: { en: 'Ready for Pickup/Delivery', he: 'מוכנה לאיסוף/משלוח' },
    COMPLETED: { en: 'Completed', he: 'הושלמה' },
  };

  const statusText = statusMessages[status]?.[locale] || status;
  const subject = locale === 'he'
    ? `עדכון הזמנה ${orderNumber}`
    : `Order Update ${orderNumber}`;

  const html = locale === 'he' ? `
    <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1>עדכון הזמנה</h1>
      <p>הזמנה מספר <strong>${orderNumber}</strong> עודכנה לסטטוס: <strong>${statusText}</strong></p>
      <a href="${trackingUrl}" style="display: inline-block; padding: 12px 24px; background-color: #f07021; color: white; text-decoration: none; border-radius: 8px; margin: 20px 0;">צפה בהזמנה</a>
      <p>בברכה,<br>תַּגִּיל</p>
    </div>
  ` : `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1>Order Update</h1>
      <p>Your order <strong>${orderNumber}</strong> has been updated to: <strong>${statusText}</strong></p>
      <a href="${trackingUrl}" style="display: inline-block; padding: 12px 24px; background-color: #f07021; color: white; text-decoration: none; border-radius: 8px; margin: 20px 0;">View Order</a>
      <p>Best regards,<br>Tagil</p>
    </div>
  `;

  await resend.emails.send({
    from: EMAIL_FROM,
    to,
    subject,
    html,
  });
}
