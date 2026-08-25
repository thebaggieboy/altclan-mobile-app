import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { fetchOrders, updateOrderStatus } from '../../services/orders';
import { notifyOrderStatusUpdated } from '../../services/notifications';

const STATUS_COLORS: Record<string, string> = {
    pending: '#F59E0B',
    processing: '#3B82F6',
    shipped: '#8B5CF6',
    delivered: '#10B981',
    cancelled: '#EF4444',
};

const STATUS_ICONS: Record<string, string> = {
    pending: 'time-outline',
    processing: 'sync-outline',
    shipped: 'airplane-outline',
    delivered: 'checkmark-circle-outline',
    cancelled: 'close-circle-outline',
};

export default function BrandOrdersScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            const all = await fetchOrders();
            setOrders(all || []);
        } catch (e) {
            console.error('Failed to load orders', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleStatusUpdate = (order: any) => {
        const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
        const buttons = statuses.map(s => ({
            text: s.charAt(0).toUpperCase() + s.slice(1),
            onPress: async () => {
                try {
                    await updateOrderStatus(order.id, { status: s });
                    await notifyOrderStatusUpdated(order.id, s, user?.id);
                    setOrders(prev =>
                        prev.map(o => (o.id === order.id ? { ...o, status: s } : o))
                    );
                    Alert.alert('Updated', `Order marked as ${s}`);
                } catch (e) {
                    Alert.alert('Error', 'Failed to update order status');
                }
            },
        }));
        buttons.push({ text: 'Cancel', onPress: async () => { } });
        Alert.alert('Update Status', `Change order #${order.id} status:`, buttons);
    };

    const filteredOrders =
        filter === 'all' ? orders : orders.filter(o => o.status === filter);

    const renderItem = ({ item }: { item: any }) => {
        const statusColor = STATUS_COLORS[item.status] || '#999';
        const statusIcon = STATUS_ICONS[item.status] || 'help-circle-outline';

        return (
            <TouchableOpacity
                style={styles.card}
                onPress={() => router.push(`/orders/${item.id}`)}
                activeOpacity={0.7}
            >
                <View style={styles.cardHeader}>
                    <View>
                        <Text style={styles.orderId}>Order #{item.id}</Text>
                        <Text style={styles.orderDate}>
                            {item.date_ordered
                                ? new Date(item.date_ordered).toLocaleDateString()
                                : 'N/A'}
                        </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: statusColor + '15' }]}>
                        <Ionicons name={statusIcon as any} size={14} color={statusColor} />
                        <Text style={[styles.statusText, { color: statusColor }]}>
                            {(item.status || 'pending').charAt(0).toUpperCase() + (item.status || 'pending').slice(1)}
                        </Text>
                    </View>
                </View>

                <View style={styles.cardBody}>
                    <View style={styles.infoRow}>
                        <Ionicons name="person-outline" size={14} color="#999" />
                        <Text style={styles.infoText}>
                            {item.customer_name || item.customer_email || 'Customer'}
                        </Text>
                    </View>
                    <Text style={styles.totalAmount}>
                        ₦{(item.total_amount || item.amount || 0).toLocaleString()}
                    </Text>
                </View>

                <View style={styles.cardFooter}>
                    <TouchableOpacity
                        style={styles.updateBtn}
                        onPress={() => handleStatusUpdate(item)}
                    >
                        <Ionicons name="swap-horizontal-outline" size={14} color="#666" />
                        <Text style={styles.updateText}>Update Status</Text>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#000" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Orders Received</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* Filter tabs */}
            <View style={styles.filterRow}>
                {['all', 'pending', 'processing', 'shipped', 'delivered'].map(f => (
                    <TouchableOpacity
                        key={f}
                        style={[styles.filterBtn, filter === f && styles.filterActive]}
                        onPress={() => setFilter(f)}
                    >
                        <Text style={[styles.filterText, filter === f && styles.filterActiveText]}>
                            {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
                        </Text>
                        {filter === f && f !== 'all' && (
                            <View style={[styles.filterDot, { backgroundColor: STATUS_COLORS[f] }]} />
                        )}
                    </TouchableOpacity>
                ))}
            </View>

            <FlatList
                data={filteredOrders}
                keyExtractor={(item) => item.id?.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="receipt-outline" size={64} color="#ddd" />
                        <Text style={styles.emptyText}>No orders found</Text>
                    </View>
                }
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadOrders(); }} />}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        padding: SPACING.m, borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
    },
    headerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
    filterRow: {
        flexDirection: 'row', paddingHorizontal: SPACING.s, paddingVertical: 8,
        gap: 4, borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
    },
    filterBtn: {
        paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
        backgroundColor: '#f5f5f5', flexDirection: 'row', alignItems: 'center', gap: 4,
    },
    filterActive: { backgroundColor: '#000' },
    filterText: { fontSize: 11, fontWeight: '600', color: '#666' },
    filterActiveText: { color: '#fff' },
    filterDot: { width: 6, height: 6, borderRadius: 3 },
    list: { padding: SPACING.m },
    card: {
        backgroundColor: '#fff', borderRadius: 14, padding: SPACING.m,
        marginBottom: SPACING.m, borderWidth: 1, borderColor: '#f0f0f0',
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    orderId: { fontSize: 14, fontWeight: '700', color: COLORS.text },
    orderDate: { fontSize: 11, color: '#999', marginTop: 2 },
    statusBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
    },
    statusText: { fontSize: 11, fontWeight: '700', textTransform: 'capitalize' },
    cardBody: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f5f5f5',
    },
    infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    infoText: { fontSize: 13, color: '#666' },
    totalAmount: { fontSize: 16, fontWeight: '800', color: COLORS.text },
    cardFooter: {
        marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f5f5f5',
        alignItems: 'flex-end',
    },
    updateBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    updateText: { fontSize: 11, fontWeight: '600', color: '#666' },
    emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 80 },
    emptyText: { marginTop: SPACING.m, color: '#999', fontSize: 16 },
});
