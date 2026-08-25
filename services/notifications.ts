import { brandsApi } from './api';

export const fetchNotifications = async () => {
    try {
        const response = await brandsApi.get('/notifications/');
        return response.data;
    } catch (error) {
        console.error('Error fetching notifications:', error);
        return [];
    }
};

export const getUnreadCount = async () => {
    try {
        const response = await brandsApi.get('/notifications/unread_count/');
        return response.data?.count || 0;
    } catch (error) {
        console.error('Error fetching unread count:', error);
        return 0;
    }
};

export const markAllRead = async () => {
    try {
        const response = await brandsApi.post('/notifications/mark_as_read/');
        return response.data;
    } catch (error) {
        console.error('Error marking notifications as read:', error);
        throw error;
    }
};

export const createNotification = async (data: {
    user?: number | string;
    notification_type: string;
    message: string;
}) => {
    try {
        const response = await brandsApi.post('/notifications/', data);
        return response.data;
    } catch (error) {
        console.error('Error creating notification:', error);
        return null;
    }
};

export const notifyMerchandiseCreated = async (name: string, userId?: string | number) => {
    return createNotification({
        user: userId,
        notification_type: 'MERCHANDISE',
        message: `New merchandise "${name}" created successfully!`,
    });
};

export const notifyOrderPlaced = async (orderId: string | number, total: number, userId?: string | number) => {
    return createNotification({
        user: userId,
        notification_type: 'ORDER',
        message: `Order #${orderId} placed successfully for ₦${total.toLocaleString()}!`,
    });
};

export const notifyOrderReceived = async (orderId: string | number, brandName: string, userId?: string | number) => {
    return createNotification({
        user: userId,
        notification_type: 'ORDER',
        message: `New order #${orderId} received for ${brandName}!`,
    });
};

export const notifyOrderStatusUpdated = async (orderId: string | number, status: string, userId?: string | number) => {
    return createNotification({
        user: userId,
        notification_type: 'ORDER',
        message: `Order #${orderId} status updated to "${status.toUpperCase()}".`,
    });
};

export const notifyReviewSubmitted = async (merchandiseName: string, rating: number, userId?: string | number) => {
    return createNotification({
        user: userId,
        notification_type: 'REVEIWS',
        message: `Submitted a ${rating}-star review for "${merchandiseName}".`,
    });
};

export const notifyBrandFollowed = async (brandName: string, userId?: string | number) => {
    return createNotification({
        user: userId,
        notification_type: 'FOLLOW',
        message: `You started following ${brandName}!`,
    });
};
