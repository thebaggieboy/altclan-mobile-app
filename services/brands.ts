import { brandsApi } from './api';

export const fetchBrands = async () => {
    try {
        const response = await brandsApi.get('/users/');
        return response.data;
    } catch (error) {
        console.error('Error fetching brands:', error);
        return [];
    }
};

export const fetchBrandById = async (id: string) => {
    try {
        const response = await brandsApi.get(`/users/${id}/`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching brand ${id}:`, error);
        throw error;
    }
};
