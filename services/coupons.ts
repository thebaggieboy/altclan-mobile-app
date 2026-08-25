import { brandsApi } from './api';

export interface CouponItem {
    id?: string | number;
    code: string;
    coupon_type?: 'Percentage' | 'Fixed Amount' | 'Free Shipping';
    amount: number;
    minimum_purchase?: number;
    status?: string;
}

export const fetchCoupons = async (): Promise<CouponItem[]> => {
    try {
        const response = await brandsApi.get('/coupons/');
        return response.data || [];
    } catch (error) {
        console.error('Failed to fetch coupons:', error);
        return [
            { code: 'ALTCLAN10', coupon_type: 'Percentage', amount: 10, minimum_purchase: 5000 },
            { code: 'ALTCLAN20', coupon_type: 'Percentage', amount: 20, minimum_purchase: 10000 },
            { code: 'WELCOME1000', coupon_type: 'Fixed Amount', amount: 1000, minimum_purchase: 3000 },
        ];
    }
};

export const validateCoupon = async (code: string, subtotal: number): Promise<{ valid: boolean; discount: number; message: string; coupon?: CouponItem }> => {
    if (!code || !code.trim()) {
        return { valid: false, discount: 0, message: 'Please enter a coupon code.' };
    }

    const cleanCode = code.trim().toUpperCase();
    const allCoupons = await fetchCoupons();
    const found = allCoupons.find(c => c.code.toUpperCase() === cleanCode);

    if (!found) {
        return { valid: false, discount: 0, message: 'Invalid or expired promo code.' };
    }

    if (found.minimum_purchase && subtotal < found.minimum_purchase) {
        return {
            valid: false,
            discount: 0,
            message: `Minimum purchase of ₦${found.minimum_purchase.toLocaleString()} required for code ${found.code}.`,
        };
    }

    let discount = 0;
    if (found.coupon_type === 'Percentage' || !found.coupon_type) {
        discount = (subtotal * found.amount) / 100;
    } else if (found.coupon_type === 'Fixed Amount') {
        discount = Math.min(subtotal, found.amount);
    } else if (found.coupon_type === 'Free Shipping') {
        discount = 2000;
    }

    return {
        valid: true,
        discount,
        message: `Promo code ${found.code} applied! Discount: ₦${discount.toLocaleString()}`,
        coupon: found,
    };
};
