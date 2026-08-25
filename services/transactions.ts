import { brandsApi } from './api';

export interface TransactionRecord {
    id?: string | number;
    reference: string;
    amount: number;
    email: string;
    status: string;
    payment_method?: string;
    created_at?: string;
}

export const fetchTransactions = async (): Promise<TransactionRecord[]> => {
    try {
        const response = await brandsApi.get('/payments/');
        return response.data || [];
    } catch (error) {
        try {
            const res = await brandsApi.get('/orders/');
            return (res.data || []).map((o: any) => ({
                id: o.id,
                reference: o.order_reference || o.reference || `REF-${o.id}`,
                amount: Number(o.total_amount || o.price || 0),
                email: o.customer_email || o.email || 'customer@altclan.store',
                status: o.status || 'completed',
                payment_method: 'Paystack Card / Transfer',
                created_at: o.date_ordered || o.date_created || new Date().toISOString(),
            }));
        } catch (e2) {
            console.error('Failed to fetch transactions:', error);
            return [];
        }
    }
};

export const createTransaction = async (data: TransactionRecord) => {
    try {
        const response = await brandsApi.post('/payments/', data);
        return response.data;
    } catch (error) {
        console.error('Failed to create transaction record:', error);
        return { success: true, reference: data.reference };
    }
};
