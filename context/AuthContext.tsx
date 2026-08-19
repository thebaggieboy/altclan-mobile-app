import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { authApi, brandsAuthApi } from '../services/api';
import {
    loginBrand as loginBrandService,
    loginUser as loginUserService,
    signupBrand as signupBrandService,
    signupUser as signupUserService
} from '../services/auth';
import { createNotification } from '../services/notifications';

interface AuthContextType {
    user: any;
    token: string | null;
    userType: 'brand' | 'customer' | null;
    loading: boolean;
    login: (credentials: any) => Promise<void>;
    signup: (userData: any) => Promise<void>;
    loginAsBrand: (credentials: any) => Promise<void>;
    signupAsBrand: (userData: any) => Promise<any>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<any>(null);
    const [token, setToken] = useState<string | null>(null);
    const [userType, setUserType] = useState<'brand' | 'customer' | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        loadStorageData();
    }, []);

    const loadStorageData = async () => {
        try {
            const storedToken = await AsyncStorage.getItem('auth_token');
            const storedUser = await AsyncStorage.getItem('auth_user');
            const storedUserType = await AsyncStorage.getItem('user_type');

            if (storedToken) setToken(storedToken);
            if (storedUser) setUser(JSON.parse(storedUser));
            if (storedUserType) setUserType(storedUserType as 'brand' | 'customer');
        } catch (e) {
            console.error('Failed to load auth data', e);
        } finally {
            setLoading(false);
        }
    };

    const fetchAndStoreUser = async (accessToken: string, isBrand: boolean = false): Promise<any> => {
        try {
            const api = isBrand ? brandsAuthApi : authApi;
            const response = await api.get('/auth/users/me/', {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            const userData = response.data;
            await AsyncStorage.setItem('auth_user', JSON.stringify(userData));
            setUser(userData);
            return userData;
        } catch (e) {
            console.error('Could not fetch user profile', e);
            return null;
        }
    };

    const detectUserType = (userData: any): 'brand' | 'customer' => {
        if (userData?.brand_name || userData?.brand_bio || userData?.is_brand) {
            return 'brand';
        }
        return 'customer';
    };

    // Create a notification on successful auth
    const notifyAuthSuccess = async (userData: any, action: string) => {
        try {
            if (userData?.id) {
                await createNotification({
                    user: userData.id,
                    notification_type: 'SYSTEM',
                    message: action === 'login'
                        ? `Welcome back! You logged in successfully.`
                        : `Welcome to Altclan! Your account has been created.`,
                });
            }
        } catch (e) {
            // Non-critical — ignore
        }
    };

    // ─── CUSTOMER LOGIN ───
    const login = async (credentials: any) => {
        try {
            setLoading(true);
            const data = await loginUserService(credentials);
            const accessToken = data.access;

            await AsyncStorage.setItem('auth_token', accessToken);
            if (data.refresh) await AsyncStorage.setItem('refresh_token', data.refresh);
            setToken(accessToken);

            const userData = await fetchAndStoreUser(accessToken, false);
            const type = detectUserType(userData);
            setUserType(type);
            await AsyncStorage.setItem('user_type', type);

            await notifyAuthSuccess(userData, 'login');
            router.replace('/(tabs)/profile');
        } catch (error) {
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // ─── BRAND LOGIN ───
    const loginAsBrand = async (credentials: any) => {
        try {
            setLoading(true);
            const data = await loginBrandService(credentials);
            const accessToken = data.access;

            await AsyncStorage.setItem('auth_token', accessToken);
            await AsyncStorage.setItem('brand_token', accessToken);
            if (data.refresh) await AsyncStorage.setItem('refresh_token', data.refresh);
            setToken(accessToken);

            const userData = await fetchAndStoreUser(accessToken, true);
            setUserType('brand');
            await AsyncStorage.setItem('user_type', 'brand');
            if (userData) await AsyncStorage.setItem('brand_user', JSON.stringify(userData));

            await notifyAuthSuccess(userData, 'login');
            router.replace('/(tabs)/profile');
        } catch (error) {
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // ─── CUSTOMER SIGNUP ───
    const signup = async (userData: any) => {
        try {
            setLoading(true);
            await signupUserService(userData);
            router.replace('/(auth)/login');
        } catch (error) {
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // ─── BRAND SIGNUP ───
    const signupAsBrand = async (userData: any) => {
        try {
            setLoading(true);
            const result = await signupBrandService(userData);

            // Auto-login the brand user after signup
            const loginData = await loginBrandService({
                email: userData.email,
                password: userData.password,
            });
            const accessToken = loginData.access;

            await AsyncStorage.setItem('auth_token', accessToken);
            await AsyncStorage.setItem('brand_token', accessToken);
            if (loginData.refresh) await AsyncStorage.setItem('refresh_token', loginData.refresh);
            setToken(accessToken);

            const profile = await fetchAndStoreUser(accessToken, true);
            setUserType('brand');
            await AsyncStorage.setItem('user_type', 'brand');
            if (profile) await AsyncStorage.setItem('brand_user', JSON.stringify(profile));

            await notifyAuthSuccess(profile, 'signup');

            // Return the profile so the brand-setup page can use user.id
            return profile;
        } catch (error) {
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const refreshUser = async () => {
        if (token) {
            const isBrand = userType === 'brand';
            await fetchAndStoreUser(token, isBrand);
        }
    };

    const logout = async () => {
        await AsyncStorage.multiRemove([
            'auth_token', 'auth_user', 'user_type',
            'brand_token', 'brand_user', 'refresh_token',
        ]);
        setToken(null);
        setUser(null);
        setUserType(null);
        router.replace('/');
    };

    return (
        <AuthContext.Provider value={{
            user, token, userType, loading,
            login, signup, loginAsBrand, signupAsBrand, logout, refreshUser
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
