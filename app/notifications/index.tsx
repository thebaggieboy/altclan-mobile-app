import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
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
import { fetchNotifications, getUnreadCount, markAllRead } from '../../services/notifications';

interface NotificationItem {
    id: number;
    notification_type: string;
    message: string;
    is_read: boolean;
    created_at: string;
    target_url?: string;
}

const TYPE_ICONS: Record<string, { name: string; color: string; bg: string }> = {
    SYSTEM: { name: 'settings-outline', color: '#1976D2', bg: '#E3F2FD' },
    ORDER: { name: 'receipt-outline', color: '#388E3C', bg: '#E8F5E9' },
    PAYMENT: { name: 'card-outline', color: '#7B1FA2', bg: '#F3E5F5' },
    LIKE: { name: 'heart-outline', color: '#D32F2F', bg: '#FFEBEE' },
    COMMENT: { name: 'chatbubble-outline', color: '#F57C00', bg: '#FFF3E0' },
    FOLLOW: { name: 'person-add-outline', color: '#00796B', bg: '#E0F2F1' },
    MERCHANDISE: { name: 'pricetag-outline', color: '#5D4037', bg: '#EFEBE9' },
    COMMUNITY: { name: 'people-outline', color: '#303F9F', bg: '#E8EAF6' },
};

const getIcon = (type: string) => TYPE_ICONS[type] || TYPE_ICONS.SYSTEM;

const formatTime = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString();
};

export default function NotificationsScreen() {
    const router = useRouter();
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const load = useCallback(async () => {
        const [data, count] = await Promise.all([
            fetchNotifications(),
            getUnreadCount(),
        ]);
        setNotifications(data);
        setUnreadCount(count);
    }, []);

    useEffect(() => {
        load().finally(() => setLoading(false));
    }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await load();
        setRefreshing(false);
    };

    const handleMarkAllRead = async () => {
        await markAllRead();
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        setUnreadCount(0);
    };

    const renderItem = ({ item }: { item: NotificationItem }) => {
        const icon = getIcon(item.notification_type);
        return (
            <View style={[styles.notifItem, !item.is_read && styles.unreadItem]}>
                <View style={[styles.iconCircle, { backgroundColor: icon.bg }]}>
                    <Ionicons name={icon.name as any} size={20} color={icon.color} />
                </View>
                <View style={styles.notifContent}>
                    <Text style={styles.notifType}>{item.notification_type}</Text>
                    <Text style={styles.notifMessage}>{item.message}</Text>
                    <Text style={styles.notifTime}>{formatTime(item.created_at)}</Text>
                </View>
                {!item.is_read && <View style={styles.unreadDot} />}
            </View>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#000" />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Notifications</Text>
                {unreadCount > 0 && (
                    <TouchableOpacity onPress={handleMarkAllRead} style={styles.markReadBtn}>
                        <Text style={styles.markReadText}>Mark all read</Text>
                    </TouchableOpacity>
                )}
            </View>

            {notifications.length === 0 ? (
                <View style={styles.center}>
                    <Ionicons name="notifications-off-outline" size={60} color="#CCC" />
                    <Text style={styles.emptyText}>No notifications yet</Text>
                </View>
            ) : (
                <FlatList
                    data={notifications}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={renderItem}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    contentContainerStyle={{ paddingBottom: 40 }}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    header: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: 16, paddingVertical: 14,
        borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
    },
    backBtn: { marginRight: 12 },
    headerTitle: { fontSize: 20, fontWeight: '800', color: '#000', flex: 1 },
    markReadBtn: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#F5F5F5', borderRadius: 8 },
    markReadText: { fontSize: 12, fontWeight: '600', color: '#333' },
    notifItem: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: 16, paddingVertical: 16,
        borderBottomWidth: 0.5, borderBottomColor: '#F0F0F0',
    },
    unreadItem: { backgroundColor: '#FAFAFA' },
    iconCircle: {
        width: 44, height: 44, borderRadius: 22,
        alignItems: 'center', justifyContent: 'center', marginRight: 14,
    },
    notifContent: { flex: 1 },
    notifType: { fontSize: 11, fontWeight: '700', color: '#999', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 },
    notifMessage: { fontSize: 14, color: '#333', lineHeight: 20 },
    notifTime: { fontSize: 11, color: '#BBB', marginTop: 4 },
    unreadDot: {
        width: 8, height: 8, borderRadius: 4,
        backgroundColor: '#1976D2', marginLeft: 8,
    },
    emptyText: { color: '#999', fontSize: 16, marginTop: 12 },
});
