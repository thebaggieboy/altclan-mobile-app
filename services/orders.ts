import { brandsApi } from './api';

export const fetchOrders = async () => {
    try {
        const response = await brandsApi.get('/orders/');
        return response.data;
    } catch (error) {
        console.error('Error fetching orders:', error);
        throw error;
    }
};

export const fetchOrderById = async (id: string) => {
    try {
        const response = await brandsApi.get(`/orders/${id}/`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching order ${id}:`, error);
        throw error;
    }
};

export const updateOrderStatus = async (id: string | number, data: any) => {
    try {
        const response = await brandsApi.patch(`/orders/${id}/`, data);
        return response.data;
    } catch (error) {
        console.error(`Error updating order ${id}:`, error);
        throw error;
    }
};

export const createOrder = async (data: any) => {
    try {
        const response = await brandsApi.post('/orders/', data);
        return response.data;
    } catch (error) {
        console.error('Error creating order:', error);
        throw error;
    }
};
