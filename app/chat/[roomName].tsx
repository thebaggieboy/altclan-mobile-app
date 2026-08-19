import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { fetchMessages, sendMessage } from '../../services/chats';

export default function ChatConversationScreen() {
    const { roomName } = useLocalSearchParams<{ roomName: string }>();
    const router = useRouter();
    const { user } = useAuth();
    const [messages, setMessages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [messageText, setMessageText] = useState('');
    const [sending, setSending] = useState(false);
    const flatListRef = useRef<FlatList>(null);
    const pollRef = useRef<any>(null);

    useEffect(() => {
        loadMessages();
        // Poll for new messages every 5 seconds
        pollRef.current = setInterval(loadMessages, 5000);
        return () => {
            if (pollRef.current) clearInterval(pollRef.current);
        };
    }, [roomName]);

    const loadMessages = async () => {
        if (!roomName) return;
        try {
            const data = await fetchMessages(roomName);
            setMessages(data || []);
        } catch (e) {
            console.error('Failed to load messages', e);
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async () => {
        if (!messageText.trim() || sending) return;
        try {
            setSending(true);
            const msg = await sendMessage(roomName!, messageText.trim(), user?.id);
            setMessages(prev => [...prev, msg]);
            setMessageText('');
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        } catch (e) {
            console.error('Failed to send message', e);
        } finally {
            setSending(false);
        }
    };

    const isMyMessage = (msg: any) => {
        return msg.sender === user?.id || msg.sender_email === user?.email;
    };

    const formatTime = (ts: string) => {
        if (!ts) return '';
        const d = new Date(ts);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const renderMessage = ({ item }: { item: any }) => {
        const mine = isMyMessage(item);
        return (
            <View style={[styles.messageBubble, mine ? styles.myMessage : styles.theirMessage]}>
                {!mine && (
                    <Text style={styles.senderName}>
                        {item.sender_name || item.sender_email || 'Unknown'}
                    </Text>
                )}
                <Text style={[styles.messageText, mine && styles.myMessageText]}>
                    {item.content}
                </Text>
                <Text style={[styles.timeText, mine && styles.myTimeText]}>
                    {formatTime(item.timestamp)}
                </Text>
            </View>
        );
    };

    const displayName = roomName ? roomName.replace(/_/g, ' ') : 'Chat';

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
                <View style={styles.headerInfo}>
                    <Text style={styles.headerTitle} numberOfLines={1}>{displayName}</Text>
                    <Text style={styles.headerSubtext}>
                        {messages.length > 0 ? `${messages.length} messages` : 'Start chatting'}
                    </Text>
                </View>
                <TouchableOpacity>
                    <Ionicons name="ellipsis-vertical" size={20} color="#999" />
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
                keyboardVerticalOffset={0}
            >
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
                    renderItem={renderMessage}
                    contentContainerStyle={styles.messageList}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons name="chatbubble-ellipses-outline" size={48} color="#ddd" />
                            <Text style={styles.emptyText}>No messages yet</Text>
                            <Text style={styles.emptySubtext}>Say hello! 👋</Text>
                        </View>
                    }
                    onContentSizeChange={() => {
                        flatListRef.current?.scrollToEnd({ animated: false });
                    }}
                />

                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Type a message..."
                        placeholderTextColor="#999"
                        value={messageText}
                        onChangeText={setMessageText}
                        multiline
                        maxLength={1000}
                    />
                    <TouchableOpacity
                        style={[styles.sendBtn, (!messageText.trim() || sending) && styles.sendBtnDisabled]}
                        onPress={handleSend}
                        disabled={!messageText.trim() || sending}
                    >
                        {sending ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <Ionicons name="send" size={18} color="#fff" />
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f8f8' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: {
        flexDirection: 'row', alignItems: 'center', gap: 12,
        padding: SPACING.m, backgroundColor: '#fff',
        borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
    },
    headerInfo: { flex: 1 },
    headerTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
    headerSubtext: { fontSize: 11, color: '#999', marginTop: 1 },
    messageList: { padding: SPACING.m, paddingBottom: 8, flexGrow: 1 },
    messageBubble: {
        maxWidth: '78%', padding: 12, borderRadius: 16, marginBottom: 8,
    },
    myMessage: {
        alignSelf: 'flex-end', backgroundColor: '#000',
        borderBottomRightRadius: 4,
    },
    theirMessage: {
        alignSelf: 'flex-start', backgroundColor: '#fff',
        borderBottomLeftRadius: 4, borderWidth: 1, borderColor: '#f0f0f0',
    },
    senderName: { fontSize: 10, fontWeight: '700', color: '#7c3aed', marginBottom: 4 },
    messageText: { fontSize: 14, color: COLORS.text, lineHeight: 20 },
    myMessageText: { color: '#fff' },
    timeText: { fontSize: 10, color: '#999', marginTop: 4, alignSelf: 'flex-end' },
    myTimeText: { color: 'rgba(255,255,255,0.6)' },
    inputContainer: {
        flexDirection: 'row', alignItems: 'flex-end', gap: 8,
        padding: SPACING.m, paddingTop: 10, backgroundColor: '#fff',
        borderTopWidth: 1, borderTopColor: '#f0f0f0',
    },
    input: {
        flex: 1, borderWidth: 1.5, borderColor: '#e5e5e5', borderRadius: 20,
        paddingHorizontal: 16, paddingVertical: 10, fontSize: 14,
        maxHeight: 100, color: COLORS.text, backgroundColor: '#fafafa',
    },
    sendBtn: {
        width: 40, height: 40, borderRadius: 20, backgroundColor: '#000',
        justifyContent: 'center', alignItems: 'center',
    },
    sendBtnDisabled: { opacity: 0.3 },
    emptyContainer: { alignItems: 'center', justifyContent: 'center', flex: 1, paddingTop: 80 },
    emptyText: { marginTop: SPACING.m, color: '#666', fontSize: 15, fontWeight: '600' },
    emptySubtext: { marginTop: 4, color: '#999', fontSize: 14 },
});
