import { brandsApi } from './api';

export const fetchBrands = async () => {
    try {
        const response = await brandsApi.get('/users/');
        if (response.data && Array.isArray(response.data) && response.data.length > 0) {
            return response.data;
        }
        const bRes = await brandsApi.get('/brands/');
        return bRes.data || [];
    } catch (error) {
        try {
            const bRes = await brandsApi.get('/brands/');
            return bRes.data || [];
        } catch (e2) {
            console.error('Error fetching brands:', error);
            return [];
        }
    }
};

export const fetchBrandById = async (id: string) => {
    try {
        const response = await brandsApi.get(`/users/${id}/`);
        return response.data;
    } catch (error) {
        try {
            const bRes = await brandsApi.get(`/brands/${id}/`);
            return bRes.data;
        } catch (e2) {
            console.error(`Error fetching brand ${id}:`, error);
            throw error;
        }
    }
};
