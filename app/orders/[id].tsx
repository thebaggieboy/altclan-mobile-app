import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';
import { fetchOrderById } from '../../services/orders';
import { getProductPrice } from '../../utils/price';

export default function OrderDetailsScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        if (id) loadOrderDetails();
    }, [id]);

    const loadOrderDetails = async () => {
        try {
            const data = await fetchOrderById(id as string);
            setOrder(data);
        } catch (error) {
            console.error('Failed to load order details', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadOrderDetails();
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    if (!order) {
        return (
            <View style={styles.center}>
                <Text>Order not found</Text>
            </View>
        );
    }

    const statusColor = getStatusColor(order.status);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Order Details</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                <View style={styles.statusSection}>
                    <Text style={[styles.statusText, { color: statusColor }]}>{order.status}</Text>
                    <Text style={styles.orderId}>{order.id}</Text>
                    <Text style={styles.orderDate}>{order.date}</Text>
                    <TouchableOpacity
                        style={styles.trackButton}
                        onPress={() => router.push('/orders/track')}
                    >
                        <Text style={styles.trackButtonText}>Track Order</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Items</Text>
                    {order.items?.map((item: any) => (
                        <View key={item.id} style={styles.itemRow}>
                            <Image source={{ uri: item.image || 'https://via.placeholder.com/150' }} style={styles.itemImage} />
                            <View style={styles.itemInfo}>
                                <Text style={styles.itemName}>{item.name}</Text>
                                <Text style={styles.itemQty}>x{item.qty}</Text>
                                <Text style={styles.itemPrice}>₦ {getProductPrice(item).toLocaleString()}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Info</Text>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Shipping Address</Text>
                        <Text style={styles.infoValue}>{order.shippingAddress}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Payment Method</Text>
                        <Text style={styles.infoValue}>{order.paymentMethod}</Text>
                    </View>
                </View>

                <View style={styles.summarySection}>
                    <View style={styles.rowBetween}>
                        <Text style={styles.summaryLabel}>Subtotal</Text>
                        <Text style={styles.summaryValue}>₦ {order.subtotal?.toLocaleString()}</Text>
                    </View>
                    <View style={styles.rowBetween}>
                        <Text style={styles.summaryLabel}>Shipping</Text>
                        <Text style={styles.summaryValue}>₦ {order.shipping?.toLocaleString()}</Text>
                    </View>
                    <View style={[styles.rowBetween, styles.totalRow]}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>₦ {order.total?.toLocaleString()}</Text>
                    </View>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
        case 'processing':
        case 'pending':
            return '#FFA500';
        case 'delivered':
        case 'completed':
            return '#4CAF50';
        case 'cancelled':
            return '#F44336';
        default:
            return COLORS.textLight;
    }
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.m,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },
    content: {
        padding: SPACING.l,
    },
    statusSection: {
        alignItems: 'center',
        marginBottom: SPACING.xl,
        paddingBottom: SPACING.l,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    statusText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: SPACING.xs,
        textTransform: 'uppercase',
    },
    orderId: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: SPACING.xs,
    },
    orderDate: {
        fontSize: 12,
        color: COLORS.textLight,
        marginBottom: SPACING.m,
    },
    trackButton: {
        backgroundColor: '#000',
        paddingHorizontal: SPACING.l,
        paddingVertical: SPACING.s,
        borderRadius: 20,
    },
    trackButtonText: {
        color: '#FFF',
        fontWeight: '600',
        fontSize: 12,
    },
    section: {
        marginBottom: SPACING.l,
        paddingBottom: SPACING.l,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: SPACING.m,
    },
    itemRow: {
        flexDirection: 'row',
        marginBottom: SPACING.m,
    },
    itemImage: {
        width: 60,
        height: 60,
        backgroundColor: '#EEE',
        borderRadius: 4,
    },
    itemInfo: {
        marginLeft: SPACING.m,
        justifyContent: 'center',
    },
    itemName: {
        fontWeight: '500',
        fontSize: 14,
        marginBottom: 2,
    },
    itemQty: {
        color: COLORS.textLight,
        fontSize: 12,
        marginBottom: 2,
    },
    itemPrice: {
        fontWeight: '600',
        fontSize: 14,
    },
    infoRow: {
        marginBottom: SPACING.m,
    },
    infoLabel: {
        fontSize: 12,
        color: COLORS.textLight,
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 14,
        fontWeight: '500',
    },
    summarySection: {
        marginTop: SPACING.s,
    },
    rowBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SPACING.s,
    },
    summaryLabel: {
        color: COLORS.textLight,
    },
    summaryValue: {
        fontWeight: '500',
    },
    totalRow: {
        marginTop: SPACING.s,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        paddingTop: SPACING.m,
    },
    totalLabel: {
        fontWeight: 'bold',
        fontSize: 16,
    },
    totalValue: {
        fontWeight: 'bold',
        fontSize: 16,
    },
});
