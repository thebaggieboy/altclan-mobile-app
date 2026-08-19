import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    RefreshControl,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { deleteProduct, fetchProducts } from '../../services/products';

export default function BrandProductsScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            const all = await fetchProducts();
            const brandName = user?.brand_name || user?.username || '';
            const mine = (all || []).filter((p: any) =>
                (p.brand_name || '').toLowerCase() === brandName.toLowerCase()
            );
            setProducts(mine);
        } catch (e) {
            console.error('Failed to load products', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleDelete = (item: any) => {
        Alert.alert(
            'Delete Product',
            `Are you sure you want to delete "${item.merchandise_name}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteProduct(item.id);
                            setProducts(prev => prev.filter(p => p.id !== item.id));
                            Alert.alert('Success', 'Product deleted successfully');
                        } catch (e) {
                            Alert.alert('Error', 'Failed to delete product');
                        }
                    },
                },
            ]
        );
    };

    const getImageUrl = (item: any) => {
        return item.display_image || item.image || item.merchandise_image || '';
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <View style={styles.cardRow}>
                {getImageUrl(item) ? (
                    <Image source={{ uri: getImageUrl(item) }} style={styles.image} />
                ) : (
                    <View style={styles.imagePlaceholder}>
                        <Ionicons name="image-outline" size={24} color="#ccc" />
                    </View>
                )}
                <View style={styles.cardInfo}>
                    <Text style={styles.productName} numberOfLines={1}>
                        {item.merchandise_name || 'Unnamed'}
                    </Text>
                    <Text style={styles.productType}>{item.merchandise_type || 'No category'}</Text>
                    <Text style={styles.productPrice}>₦{(item.price || 0).toLocaleString()}</Text>
                    {item.labels && item.labels !== 'None' && (
                        <View style={styles.labelBadge}>
                            <Text style={styles.labelText}>{item.labels}</Text>
                        </View>
                    )}
                </View>
            </View>
            <View style={styles.cardActions}>
                <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => router.push(`/brands/${item.id}`)}
                >
                    <Ionicons name="eye-outline" size={18} color="#666" />
                    <Text style={styles.actionText}>View</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionBtn, styles.deleteBtn]}
                    onPress={() => handleDelete(item)}
                >
                    <Ionicons name="trash-outline" size={18} color="#E53935" />
                    <Text style={[styles.actionText, { color: '#E53935' }]}>Delete</Text>
                </TouchableOpacity>
            </View>
        </View>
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
                <Text style={styles.headerTitle}>My Products</Text>
                <TouchableOpacity onPress={() => router.push('/brand/add-product')}>
                    <Ionicons name="add-circle-outline" size={26} color={COLORS.text} />
                </TouchableOpacity>
            </View>

            {/* Stats */}
            <View style={styles.statsRow}>
                <View style={styles.stat}>
                    <Text style={styles.statValue}>{products.length}</Text>
                    <Text style={styles.statLabel}>Total</Text>
                </View>
                <View style={styles.stat}>
                    <Text style={styles.statValue}>
                        {products.filter(p => p.labels?.toLowerCase().includes('new')).length}
                    </Text>
                    <Text style={styles.statLabel}>New</Text>
                </View>
                <View style={styles.stat}>
                    <Text style={styles.statValue}>
                        {products.filter(p => p.labels?.toLowerCase().includes('limited')).length}
                    </Text>
                    <Text style={styles.statLabel}>Limited</Text>
                </View>
            </View>

            <FlatList
                data={products}
                keyExtractor={(item) => item.id?.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="cube-outline" size={64} color="#ddd" />
                        <Text style={styles.emptyText}>No products yet</Text>
                        <TouchableOpacity
                            style={styles.addButton}
                            onPress={() => router.push('/brand/add-product')}
                        >
                            <Text style={styles.addButtonText}>ADD YOUR FIRST PRODUCT</Text>
                        </TouchableOpacity>
                    </View>
                }
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadProducts(); }} />}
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
    statsRow: {
        flexDirection: 'row', justifyContent: 'space-around', paddingVertical: SPACING.m,
        borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
    },
    stat: { alignItems: 'center' },
    statValue: { fontSize: 20, fontWeight: '800', color: COLORS.text },
    statLabel: { fontSize: 11, color: '#999', fontWeight: '500', marginTop: 2 },
    list: { padding: SPACING.m },
    card: {
        backgroundColor: '#fff', borderRadius: 12, padding: SPACING.m,
        marginBottom: SPACING.m, borderWidth: 1, borderColor: '#f0f0f0',
    },
    cardRow: { flexDirection: 'row', gap: 12 },
    image: { width: 72, height: 72, borderRadius: 8, backgroundColor: '#f0f0f0' },
    imagePlaceholder: {
        width: 72, height: 72, borderRadius: 8, backgroundColor: '#f5f5f5',
        justifyContent: 'center', alignItems: 'center',
    },
    cardInfo: { flex: 1 },
    productName: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 2 },
    productType: { fontSize: 12, color: '#999', marginBottom: 4 },
    productPrice: { fontSize: 15, fontWeight: '800', color: COLORS.text },
    labelBadge: {
        backgroundColor: '#f0edf7', paddingHorizontal: 8, paddingVertical: 2,
        borderRadius: 8, alignSelf: 'flex-start', marginTop: 4,
    },
    labelText: { fontSize: 10, fontWeight: '600', color: '#7c3aed' },
    cardActions: {
        flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: SPACING.s,
        paddingTop: SPACING.s, borderTopWidth: 1, borderTopColor: '#f5f5f5',
    },
    actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4, paddingHorizontal: 8 },
    deleteBtn: {},
    actionText: { fontSize: 12, fontWeight: '600', color: '#666' },
    emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 80 },
    emptyText: { marginTop: SPACING.m, color: '#999', fontSize: 16, marginBottom: SPACING.l },
    addButton: { backgroundColor: '#000', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 25 },
    addButtonText: { color: '#fff', fontWeight: '700', fontSize: 12, letterSpacing: 1 },
});
