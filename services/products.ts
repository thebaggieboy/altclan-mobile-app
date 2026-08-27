import { brandsApi } from "./api";

export const fetchProducts = async (opts?: {
  brandId?: string | number;
  brandName?: string;
}) => {
  try {
    const params: any = {};
    if (opts?.brandId) params.brand = opts.brandId;
    if (opts?.brandName) params.brand_name = opts.brandName;
    const response = await brandsApi.get("/merchandises/", { params });
    return response.data;
  } catch (error) {
    console.error("Error fetching products:", error);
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
    const response = await brandsApi.post("/merchandises/", data);
    return response.data;
  } catch (error) {
    console.error("Error creating product:", error);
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

export const fetchProductReviews = async (productId: string | number) => {
  try {
    const response = await brandsApi.get("/reviews/");
    const allReviews = response.data || [];
    const pId = parseInt(String(productId), 10);
    return allReviews.filter(
      (r: any) =>
        r.merchandise_id === pId ||
        String(r.merchandise_id) === String(productId),
    );
  } catch (error) {
    console.error(`Error fetching reviews for product ${productId}:`, error);
    return [];
  }
};

export const createProductReview = async (reviewData: {
  merchandise_id: number;
  merchandise_name?: string;
  individual_rating: number;
  review: string;
  email?: string;
}) => {
  try {
    const response = await brandsApi.post("/reviews/", reviewData);
    return response.data;
  } catch (error) {
    console.error("Error submitting review:", error);
    throw error;
  }
};
