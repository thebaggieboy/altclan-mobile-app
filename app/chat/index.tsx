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
import { useAuth } from '../../context/AuthContext';
import { fetchChatRooms } from '../../services/chats';

export default function ChatListScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [rooms, setRooms] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadRooms();
    }, []);

    const loadRooms = async () => {
        try {
            const data = await fetchChatRooms();
            setRooms(data || []);
        } catch (e) {
            console.error('Failed to load chat rooms', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const formatTime = (ts: string) => {
        if (!ts) return '';
        const d = new Date(ts);
        const now = new Date();
        const diffMs = now.getTime() - d.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        const diffHrs = Math.floor(diffMins / 60);
        if (diffHrs < 24) return `${diffHrs}h ago`;
        const diffDays = Math.floor(diffHrs / 24);
        if (diffDays < 7) return `${diffDays}d ago`;
        return d.toLocaleDateString();
    };

    const getOtherParticipant = (room: any) => {
        const emails = room.participant_emails || [];
        const other = emails.find((e: string) => e !== user?.email);
        return other || room.name || 'Chat';
    };

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/chat/${item.name}`)}
            activeOpacity={0.7}
        >
            <View style={styles.avatar}>
                <Ionicons name="person-outline" size={20} color="#666" />
            </View>
            <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                    <Text style={styles.roomName} numberOfLines={1}>
                        {getOtherParticipant(item)}
                    </Text>
                    {item.last_message?.timestamp && (
                        <Text style={styles.timeText}>
                            {formatTime(item.last_message.timestamp)}
                        </Text>
                    )}
                </View>
                {item.last_message ? (
                    <Text style={styles.lastMessage} numberOfLines={1}>
                        {item.last_message.content}
                    </Text>
                ) : (
                    <Text style={styles.noMessage}>No messages yet</Text>
                )}
            </View>
        </TouchableOpacity>
    );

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
                <Text style={styles.headerTitle}>Messages</Text>
                <View style={{ width: 24 }} />
            </View>

            <FlatList
                data={rooms}
                keyExtractor={(item) => item.id?.toString() || item.name}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="chatbubbles-outline" size={64} color="#ddd" />
                        <Text style={styles.emptyTitle}>No conversations yet</Text>
                        <Text style={styles.emptySubtext}>
                            Start a conversation by messaging a brand from their profile page
                        </Text>
                    </View>
                }
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadRooms(); }} />}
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
    list: { paddingVertical: 4 },
    card: {
        flexDirection: 'row', alignItems: 'center', paddingVertical: 14,
        paddingHorizontal: SPACING.m, gap: 12, borderBottomWidth: 1, borderBottomColor: '#f5f5f5',
    },
    avatar: {
        width: 48, height: 48, borderRadius: 24, backgroundColor: '#f0f0f0',
        justifyContent: 'center', alignItems: 'center',
    },
    cardContent: { flex: 1 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
    roomName: { fontSize: 14, fontWeight: '700', color: COLORS.text, flex: 1, marginRight: 8 },
    timeText: { fontSize: 11, color: '#999' },
    lastMessage: { fontSize: 13, color: '#666', lineHeight: 18 },
    noMessage: { fontSize: 13, color: '#bbb', fontStyle: 'italic' },
    emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 100, paddingHorizontal: 40 },
    emptyTitle: { marginTop: SPACING.m, color: '#666', fontSize: 16, fontWeight: '600' },
    emptySubtext: { marginTop: 8, color: '#999', fontSize: 13, textAlign: 'center', lineHeight: 20 },
});
