import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

// Auth API Base URL — altclan-api for customer users
export const AUTH_API_COFIG = {
  baseURL: "https://altclan-api.onrender.com",
  timeout: 60000,
};

// Local Auth API (Uncomment to use)
// export const AUTH_API_COFIG = {
//     baseURL: 'http://192.168.1.189:8000', // Replace with your computer's local IP
//     timeout: 60000,
// };

// Brands API Base URL — altclan-brands-api for products, orders, etc.
export const BRANDS_API_CONFIG = {
  baseURL: "https://altclan-brands-api-1-1.onrender.com/api",
  timeout: 60000,
};

// Local Brands API (Uncomment to use)
// export const BRANDS_API_CONFIG = {
//     baseURL: 'http://192.168.1.189:8001/api', // Replace with your computer's local IP
//     timeout: 60000,
// };

// Brands Auth API — altclan-brands-api WITHOUT /api suffix, for auth endpoints
export const BRANDS_AUTH_CONFIG = {
  baseURL: "https://altclan-brands-api-1-1.onrender.com",
  timeout: 60000,
};

export const API_BASE_URLS = {
  user: `${AUTH_API_COFIG.baseURL}/api`,
  brand: BRANDS_API_CONFIG.baseURL,
} as const;

// Local Brands Auth API (Uncomment to use)
// export const BRANDS_AUTH_CONFIG = {
//     baseURL: 'http://192.168.1.189:8001', // Replace with your computer's local IP
//     timeout: 60000,
// };

// Instance for Customer Auth related calls
export const authApi = axios.create(AUTH_API_COFIG);

// Instance for Content (Products, Orders, etc.)
export const brandsApi = axios.create(BRANDS_API_CONFIG);

// Instance for Brand Auth (signup/login)
export const brandsAuthApi = axios.create(BRANDS_AUTH_CONFIG);

const addTokenInterceptor = (instance: any) => {
  instance.interceptors.request.use(
    async (config: any) => {
      const token = await AsyncStorage.getItem("auth_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error: any) => {
      return Promise.reject(error);
    },
  );
};

const addRoleBasedBaseUrlInterceptor = (instance: any) => {
  instance.interceptors.request.use(async (config: any) => {
    const userType = await AsyncStorage.getItem("user_type");
    config.baseURL =
      userType === "customer" ? API_BASE_URLS.user : API_BASE_URLS.brand;
    return config;
  });
};

addTokenInterceptor(authApi);
addTokenInterceptor(brandsApi);
addTokenInterceptor(brandsAuthApi);
addRoleBasedBaseUrlInterceptor(brandsApi);
