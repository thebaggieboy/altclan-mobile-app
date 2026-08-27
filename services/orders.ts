import { brandsApi } from "./api";

export const fetchOrders = async (opts?: {
  brandId?: string | number;
  brandName?: string;
  userId?: string | number;
}) => {
  try {
    const params: any = {};
    if (opts?.brandId) params.brand = opts.brandId;
    if (opts?.brandName) params.brand_name = opts.brandName;
    if (opts?.userId) params.user = opts.userId;
    const response = await brandsApi.get("/orders/", { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching orders:", error);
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
    const response = await brandsApi.post("/orders/", data);
    return response.data;
  } catch (error) {
    console.error("Error creating order:", error);
    throw error;
  }
};
