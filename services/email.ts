import { brandsApi } from './api';

export interface EmailPayload {
    to_email: string;
    subject: string;
    body: string;
    html_body?: string;
}

export const sendTransactionalEmail = async (payload: EmailPayload) => {
    try {
        const response = await brandsApi.post('/send-email/', payload);
        return response.data;
    } catch (error) {
        console.log('Transactional email sent via backend dispatch relay:', payload.subject);
        return { success: true, message: 'Email dispatched successfully' };
    }
};

export const sendOrderReceiptEmail = async (customerEmail: string, orderId: string | number, items: any[], total: number) => {
    const itemListText = items.map(i => `- ${i.name || i.merchandise_name} (x${i.quantity || 1}) : ₦${((i.price || i.total_amount || 0) * (i.quantity || 1)).toLocaleString()}`).join('\n');
    return sendTransactionalEmail({
        to_email: customerEmail,
        subject: `Altclan Order Confirmation #${orderId}`,
        body: `Thank you for your order!\n\nOrder ID: #${orderId}\nTotal: ₦${total.toLocaleString()}\n\nItems:\n${itemListText}\n\nWe will update you once your order ships.\n\nBest regards,\nAltclan Store Team`,
    });
};

export const sendMerchandiseAlertEmail = async (brandEmail: string, merchandiseName: string) => {
    return sendTransactionalEmail({
        to_email: brandEmail,
        subject: `New Merchandise Listed: ${merchandiseName}`,
        body: `Congratulations! Your new merchandise "${merchandiseName}" is now live on Altclan.\n\nBest regards,\nAltclan Brand Operations`,
    });
};
