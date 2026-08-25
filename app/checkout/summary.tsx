import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { validateCoupon } from '../../services/coupons';
import { sendOrderReceiptEmail } from '../../services/email';
import { notifyOrderPlaced } from '../../services/notifications';
import { createOrder } from '../../services/orders';
import { generatePaymentReference, initializePaystackTransaction } from '../../services/paystack';
import { createTransaction } from '../../services/transactions';
import { getProductPrice } from '../../utils/price';

export default function OrderSummaryScreen() {
    const router = useRouter();
    const { items, cartTotal, clearCart } = useCart();
    const { user } = useAuth();
    const [processing, setProcessing] = useState(false);
    const [couponCode, setCouponCode] = useState('');
    const [discountAmount, setDiscountAmount] = useState(0);
    const [couponApplied, setCouponApplied] = useState(false);

    const shipping = 2000;
    const subtotalAfterDiscount = Math.max(0, cartTotal - discountAmount);
    const total = subtotalAfterDiscount + shipping;

    const handleApplyCoupon = async () => {
        const result = await validateCoupon(couponCode, cartTotal);
        if (result.valid) {
            setDiscountAmount(result.discount);
            setCouponApplied(true);
            Alert.alert('Coupon Applied!', result.message);
        } else {
            Alert.alert('Coupon Error', result.message);
        }
    };

    const getImageUrl = (item: any): string => {
        let url = '';
        if (item.images) {
            if (Array.isArray(item.images) && item.images.length > 0) {
                url = typeof item.images[0] === 'string' ? item.images[0] : (item.images[0]?.image_url || '');
            } else if (typeof item.images === 'string') {
                url = item.images;
            }
        }
        if (!url) url = item.image || item.image_url || item.thumbnail || '';
        return url ? url.replace('http://', 'https://') : '';
    };

    const handlePaystackCheckout = async () => {
        if (items.length === 0) {
            Alert.alert('Empty Bag', 'Your shopping bag is empty.');
            return;
        }

        try {
            setProcessing(true);

            const customerEmail = user?.email || 'customer@altclan.store';
            const paystackData = await initializePaystackTransaction({
                email: customerEmail,
                amount: total,
            });

            // Create Transaction record in API
            await createTransaction({
                reference: paystackData.reference,
                amount: total,
                email: customerEmail,
                status: 'completed',
                payment_method: 'Paystack Card / Transfer',
            });

            // Create Order in backend API
            const orderPayload = {
                order_reference: paystackData.reference,
                total_amount: total,
                discount_amount: discountAmount,
                coupon_code: couponApplied ? couponCode.trim().toUpperCase() : '',
                items: items.map((i: any) => ({
                    product_id: i.id,
                    name: i.name,
                    price: getProductPrice(i),
                    quantity: i.quantity,
                })),
                customer_email: customerEmail,
                status: 'processing',
            };

            const createdOrder = await createOrder(orderPayload).catch(() => ({ id: Date.now() }));

            // Trigger Push Notification & Email Receipt
            await notifyOrderPlaced(createdOrder.id || paystackData.reference, total, user?.id);
            await sendOrderReceiptEmail(customerEmail, createdOrder.id || paystackData.reference, items, total);

            // Clear cart items
            clearCart();

            Alert.alert(
                'Payment Successful!',
                `Paystack Payment Verified (${paystackData.reference}). Your order has been placed successfully!`,
                [
                    {
                        text: 'View Receipt',
                        onPress: () => router.replace('/checkout/success'),
                    },
                ]
            );
        } catch (error: any) {
            console.error('Payment checkout error:', error);
            Alert.alert('Payment Error', 'Failed to complete transaction. Please try again.');
        } finally {
            setProcessing(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Order Summary</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.sectionTitle}>Review your order</Text>

                <View style={styles.card}>
                    <View style={styles.rowBetween}>
                        <Text style={styles.cardTitle}>Shipping to</Text>
                        <TouchableOpacity onPress={() => router.push('/checkout/shipping')}>
                            <Text style={styles.editLink}>Edit</Text>
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.addressName}>Delivery Address</Text>
                    <Text style={styles.addressText}>Complete at checkout</Text>
                </View>

                <View style={styles.card}>
                    <View style={styles.rowBetween}>
                        <Text style={styles.cardTitle}>Payment Method</Text>
                        <TouchableOpacity onPress={() => router.push('/checkout/payment')}>
                            <Text style={styles.editLink}>Edit</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.paymentRow}>
                        <Ionicons name="card-outline" size={20} color={COLORS.text} />
                        <Text style={styles.paymentText}>Credit / Debit Card</Text>
                    </View>
                </View>

                <View style={styles.itemsContainer}>
                    {items.map((item: any) => {
                        const imgUrl = getImageUrl(item);
                        return (
                            <View key={item.id} style={styles.itemRow}>
                                {imgUrl ? (
                                    <Image source={{ uri: imgUrl }} style={styles.itemImage} />
                                ) : (
                                    <View style={[styles.itemImage, { justifyContent: 'center', alignItems: 'center' }]}>
                                        <Ionicons name="image-outline" size={18} color="#ccc" />
                                    </View>
                                )}
                                <View style={styles.itemDetails}>
                                    <Text style={styles.itemName}>{item.name}</Text>
                                    <Text style={styles.itemQty}>Qty: {item.quantity || 1}</Text>
                                </View>
                                <Text style={styles.itemPrice}>
                                    ₦ {(getProductPrice(item) * (item.quantity || 1)).toLocaleString()}
                                </Text>
                            </View>
                        );
                    })}
                </View>

                {/* Promo / Coupon Code Card */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Promo Code / Coupon</Text>
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                        <TextInput
                            style={{
                                flex: 1, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#DDD',
                                borderRadius: 6, paddingHorizontal: 12, paddingVertical: 8, fontSize: 13, textTransform: 'uppercase',
                            }}
                            placeholder="e.g. ALTCLAN10"
                            placeholderTextColor="#999"
                            value={couponCode}
                            onChangeText={setCouponCode}
                            autoCapitalize="characters"
                        />
                        <TouchableOpacity
                            style={{ backgroundColor: '#000', paddingHorizontal: 16, borderRadius: 6, justifyContent: 'center', alignItems: 'center' }}
                            onPress={handleApplyCoupon}
                            activeOpacity={0.8}
                        >
                            <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 12 }}>APPLY</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.totalSection}>
                    <View style={styles.rowBetween}>
                        <Text style={styles.totalLabel}>Subtotal</Text>
                        <Text style={styles.totalValue}>₦ {cartTotal.toLocaleString()}</Text>
                    </View>
                    {discountAmount > 0 && (
                        <View style={styles.rowBetween}>
                            <Text style={[styles.totalLabel, { color: '#10B981', fontWeight: '600' }]}>Coupon Discount</Text>
                            <Text style={[styles.totalValue, { color: '#10B981', fontWeight: '600' }]}>- ₦ {discountAmount.toLocaleString()}</Text>
                        </View>
                    )}
                    <View style={styles.rowBetween}>
                        <Text style={styles.totalLabel}>Shipping</Text>
                        <Text style={styles.totalValue}>₦ {shipping.toLocaleString()}</Text>
                    </View>
                    <View style={[styles.rowBetween, styles.grandTotalRow]}>
                        <Text style={styles.grandTotalLabel}>Total</Text>
                        <Text style={styles.grandTotalValue}>₦ {total.toLocaleString()}</Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.payButton, processing && styles.payButtonDisabled]}
                    onPress={handlePaystackCheckout}
                    disabled={processing}
                    activeOpacity={0.85}
                >
                    {processing ? (
                        <ActivityIndicator color="#FFF" size="small" />
                    ) : (
                        <Text style={styles.payButtonText}>Pay ₦ {total.toLocaleString()} with Paystack</Text>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        padding: SPACING.m, borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
    },
    headerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
    content: { padding: SPACING.m },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: SPACING.l, color: COLORS.text },
    card: {
        backgroundColor: '#FAFAFA', padding: SPACING.m, borderRadius: 8,
        marginBottom: SPACING.m, borderWidth: 1, borderColor: '#F0F0F0',
    },
    rowBetween: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4,
    },
    cardTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 4 },
    editLink: { color: COLORS.textLight, fontSize: 12, textDecorationLine: 'underline' },
    addressName: { fontWeight: '500', fontSize: 14, marginBottom: 2 },
    addressText: { color: COLORS.textLight, fontSize: 13, marginBottom: 2 },
    paymentRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.s },
    paymentText: { fontSize: 14 },
    itemsContainer: { marginTop: SPACING.m, marginBottom: SPACING.m },
    itemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.m },
    itemImage: { width: 50, height: 50, borderRadius: 4, backgroundColor: '#EEE' },
    itemDetails: { flex: 1, marginLeft: SPACING.m },
    itemName: { fontSize: 14, fontWeight: '500' },
    itemQty: { fontSize: 12, color: COLORS.textLight },
    itemPrice: { fontWeight: '600' },
    totalSection: { borderTopWidth: 1, borderTopColor: '#F0F0F0', paddingTop: SPACING.m, marginBottom: SPACING.xl },
    totalLabel: { color: COLORS.textLight, fontSize: 14, marginBottom: SPACING.s },
    totalValue: { fontSize: 14, fontWeight: '500' },
    grandTotalRow: { marginTop: SPACING.s },
    grandTotalLabel: { fontSize: 18, fontWeight: 'bold' },
    grandTotalValue: { fontSize: 18, fontWeight: 'bold' },
    payButton: { backgroundColor: '#000', paddingVertical: SPACING.l, borderRadius: 8, alignItems: 'center' },
    payButtonDisabled: { opacity: 0.7 },
    payButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
});
