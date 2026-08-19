import { authApi, brandsAuthApi } from './api';

/**
 * Extract a human-readable error message from an Axios error
 */
const extractErrorMessage = (err: any): string => {
    if (err?.response?.data) {
        const data = err.response.data;
        if (typeof data === 'string') return data;
        if (data.detail) return data.detail;
        if (data.non_field_errors) {
            return Array.isArray(data.non_field_errors)
                ? data.non_field_errors.join('. ')
                : data.non_field_errors;
        }
        // Field-specific errors
        const firstKey = Object.keys(data)[0];
        if (firstKey) {
            const val = data[firstKey];
            return `${firstKey}: ${Array.isArray(val) ? val.join('. ') : val}`;
        }
    }
    if (err?.message?.includes('Network Error')) {
        return 'Network error. Please check your internet connection.';
    }
    return err?.message || 'Something went wrong. Please try again.';
};

// ─── CUSTOMER AUTH (via altclan-api) ───

export const loginUser = async (credentials: any) => {
    try {
        const response = await authApi.post('/auth/jwt/create', credentials);
        return response.data;
    } catch (error: any) {
        const msg = extractErrorMessage(error);
        const err = new Error(msg);
        (err as any).response = error?.response;
        throw err;
    }
};

export const signupUser = async (userData: any) => {
    try {
        const response = await authApi.post('/auth/users/', {
            email: userData.email,
            username: userData.email, // Djoser may require username
            password: userData.password,
            re_password: userData.password,
        });
        return response.data;
    } catch (error: any) {
        const msg = extractErrorMessage(error);
        const err = new Error(msg);
        (err as any).response = error?.response;
        throw err;
    }
};

// ─── BRAND AUTH (via altclan-brands-api) ───

export const loginBrand = async (credentials: any) => {
    try {
        const response = await brandsAuthApi.post('/auth/jwt/create', credentials);
        return response.data;
    } catch (error: any) {
        const msg = extractErrorMessage(error);
        const err = new Error(msg);
        (err as any).response = error?.response;
        throw err;
    }
};

export const signupBrand = async (userData: any) => {
    try {
        const response = await brandsAuthApi.post('/auth/users/', {
            email: userData.email,
            password: userData.password,
        });
        return response.data;
    } catch (error: any) {
        const msg = extractErrorMessage(error);
        const err = new Error(msg);
        (err as any).response = error?.response;
        throw err;
    }
};

/**
 * Fetch user profile from the brands API
 */
export const fetchBrandUserProfile = async (token: string) => {
    try {
        const response = await brandsAuthApi.get('/auth/users/me/', {
            headers: { Authorization: `Bearer ${token}` },
        });
        return response.data;
    } catch (error) {
        console.error('Failed to fetch brand user profile', error);
        return null;
    }
};
