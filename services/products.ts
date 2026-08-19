import { brandsApi } from './api';

export const fetchProducts = async () => {
    try {
        const response = await brandsApi.get('/merchandises/');
        return response.data;
    } catch (error) {
        console.error('Error fetching products:', error);
        return [];
    }
};

export const fetchProductById = async (id: string) => {
    try {
        const response = await brandsApi.get(`/merchandises/${id}/`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching product ${id}:`, error);
        return null;
    }
};

export const createProduct = async (data: any) => {
    try {
        const response = await brandsApi.post('/merchandises/', data);
        return response.data;
    } catch (error) {
        console.error('Error creating product:', error);
        throw error;
    }
};

export const updateProduct = async (id: string | number, data: any) => {
    try {
        const response = await brandsApi.put(`/merchandises/${id}/`, data);
        return response.data;
    } catch (error) {
        console.error(`Error updating product ${id}:`, error);
        throw error;
    }
};

export const deleteProduct = async (id: string | number) => {
    try {
        const response = await brandsApi.delete(`/merchandises/${id}/`);
        return response.data;
    } catch (error) {
        console.error(`Error deleting product ${id}:`, error);
        throw error;
    }
};
