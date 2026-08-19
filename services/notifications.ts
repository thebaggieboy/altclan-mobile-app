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
    user: number;
    notification_type: string;
    message: string;
}) => {
    try {
        const response = await brandsApi.post('/notifications/', data);
        return response.data;
    } catch (error) {
        // Silently fail — notifications are not critical
        console.error('Error creating notification:', error);
        return null;
    }
};
