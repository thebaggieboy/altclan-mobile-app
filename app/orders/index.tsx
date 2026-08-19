import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';
import { fetchOrders } from '../../services/orders';

export default function OrderListScreen() {
    const router = useRouter();
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            const data = await fetchOrders();
            setOrders(data);
        } catch (error) {
            console.error('Failed to load orders', error);
            // Keep empty or show error state
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadOrders();
    };

    const getStatusColor = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'processing':
            case 'pending':
                return '#FFA500'; // Orange
            case 'delivered':
            case 'completed':
                return '#4CAF50'; // Green
            case 'cancelled':
                return '#F44336'; // Red
            default:
                return COLORS.textLight;
        }
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Orders</Text>
                <View style={{ width: 24 }} />
            </View>

            <FlatList
                data={orders}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.orderCard}
                        onPress={() => router.push(`/orders/${item.id}`)}
                    >
                        <View style={styles.orderHeader}>
                            <Text style={styles.orderId}>{item.id}</Text>
                            <Text style={styles.orderDate}>{item.date}</Text>
                        </View>

                        <View style={styles.orderBody}>
                            <View>
                                <Text style={styles.label}>Total Amount</Text>
                                <Text style={styles.amount}>₦ {item.total?.toLocaleString()}</Text>
                            </View>
                            <View style={styles.statusContainer}>
                                <View
                                    style={[
                                        styles.statusDot,
                                        { backgroundColor: getStatusColor(item.status) },
                                    ]}
                                />
                                <Text
                                    style={[
                                        styles.statusText,
                                        { color: getStatusColor(item.status) },
                                    ]}
                                >
                                    {item.status}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.orderFooter}>
                            <Text style={styles.itemsCount}>{item.items} Items</Text>
                            <Ionicons name="chevron-forward" size={16} color={COLORS.textLight} />
                        </View>
                    </TouchableOpacity>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="receipt-outline" size={64} color="#DDD" />
                        <Text style={styles.emptyText}>No orders yet</Text>
                        <TouchableOpacity
                            style={styles.shopButton}
                            onPress={() => router.push('/(tabs)')}
                        >
                            <Text style={styles.shopButtonText}>Start Shopping</Text>
                        </TouchableOpacity>
                    </View>
                }
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            />
        </SafeAreaView>
    );
}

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
    listContent: {
        padding: SPACING.m,
    },
    orderCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        marginBottom: SPACING.m,
        padding: SPACING.m,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SPACING.m,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F5F5', // Very subtle separator
        paddingBottom: SPACING.s,
    },
    orderId: {
        fontWeight: '600',
        fontSize: 14,
    },
    orderDate: {
        color: COLORS.textLight,
        fontSize: 12,
    },
    orderBody: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.m,
    },
    label: {
        fontSize: 10,
        color: COLORS.textLight,
        marginBottom: 2,
        textTransform: 'uppercase',
    },
    amount: {
        fontWeight: 'bold',
        fontSize: 16,
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FAFAFA',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 6,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    orderFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    itemsCount: {
        fontSize: 12,
        color: COLORS.textLight,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 100,
    },
    emptyText: {
        marginTop: SPACING.m,
        color: COLORS.textLight,
        fontSize: 16,
        marginBottom: SPACING.l,
    },
    shopButton: {
        backgroundColor: '#000000',
        paddingHorizontal: SPACING.xl,
        paddingVertical: SPACING.m,
        borderRadius: 8,
    },
    shopButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
});
