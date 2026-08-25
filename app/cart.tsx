import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    FlatList,
    Image,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { COLORS, SPACING } from '../constants/theme';
import { useCart } from '../context/CartContext';
import { fetchProducts } from '../services/products';
import { getProductPrice } from '../utils/price';

export default function CartScreen() {
    const { items, cartTotal, removeFromCart, updateQuantity } = useCart();
    const router = useRouter();
    const [suggestions, setSuggestions] = useState<any[]>([]);

    useEffect(() => {
        loadSuggestions();
    }, []);

    const loadSuggestions = async () => {
        try {
            const products = await fetchProducts();
            // Show a few random products as suggestions
            const shuffled = (products || []).sort(() => 0.5 - Math.random());
            setSuggestions(shuffled.slice(0, 4));
        } catch (e) {
            console.error('Failed to load suggestions', e);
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

    const renderItem = ({ item }: { item: any }) => {
        const imageUrl = getImageUrl(item);
        return (
            <View style={styles.itemContainer}>
                {imageUrl ? (
                    <Image source={{ uri: imageUrl }} style={styles.itemImage} resizeMode="cover" />
                ) : (
                    <View style={[styles.itemImage, { justifyContent: 'center', alignItems: 'center' }]}>
                        <Ionicons name="bag-outline" size={24} color="#ccc" />
                    </View>
                )}
                <View style={styles.itemDetails}>
                    <View style={styles.itemHeader}>
                        <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
                        <TouchableOpacity onPress={() => removeFromCart(item.id)}>
                            <Ionicons name="close-outline" size={20} color={COLORS.textLight} />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.itemPrice}>₦ {getProductPrice(item).toLocaleString()}</Text>
                    <View style={styles.quantityContainer}>
                        <Text style={styles.quantityLabel}>Qty: {item.quantity}</Text>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.title}>MY BAG</Text>
                <Text style={styles.count}>{items.length} ITEMS</Text>
            </View>

            {items.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="bag-outline" size={52} color="#ccc" />
                    <Text style={styles.emptyText}>Your bag is empty</Text>
                    <TouchableOpacity style={styles.shopButton} onPress={() => router.push('/(tabs)')}>
                        <Text style={styles.shopButtonText}>START SHOPPING</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <>
                    <FlatList
                        data={items}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={renderItem}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                        ListFooterComponent={
                            suggestions.length > 0 ? (
                                <View style={styles.suggestionsContainer}>
                                    <Text style={styles.suggestionsTitle}>You might also like</Text>
                                    <FlatList
                                        horizontal
                                        data={suggestions}
                                        keyExtractor={(item) => `sug-${item.id}`}
                                        showsHorizontalScrollIndicator={false}
                                        renderItem={({ item }) => {
                                            const imgUrl = getImageUrl(item);
                                            return (
                                                <TouchableOpacity style={styles.suggestionCard} onPress={() => router.push(`/${item.id}`)}>
                                                    {imgUrl ? (
                                                        <Image source={{ uri: imgUrl }} style={styles.suggestionImage} />
                                                    ) : (
                                                        <View style={[styles.suggestionImage, { justifyContent: 'center', alignItems: 'center' }]}>
                                                            <Ionicons name="image-outline" size={20} color="#ccc" />
                                                        </View>
                                                    )}
                                                    <Text style={styles.suggestionName} numberOfLines={1}>
                                                        {item.merchandise_name || item.name}
                                                    </Text>
                                                    <Text style={styles.suggestionPrice}>
                                                        ₦ {getProductPrice(item).toLocaleString()}
                                                    </Text>
                                                </TouchableOpacity>
                                            );
                                        }}
                                    />
                                </View>
                            ) : null
                        }
                    />
                    <View style={styles.footer}>
                        <View style={styles.totalRow}>
                            <Text style={styles.totalLabel}>TOTAL</Text>
                            <Text style={styles.totalAmount}>₦ {cartTotal.toLocaleString()}</Text>
                        </View>
                        <TouchableOpacity style={styles.checkoutButton} onPress={() => router.push('/checkout/shipping')}>
                            <Text style={styles.checkoutText}>CHECKOUT</Text>
                        </TouchableOpacity>
                    </View>
                </>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: {
        padding: SPACING.m, flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F5F5F5',
    },
    title: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, letterSpacing: 1 },
    count: { fontSize: 12, color: COLORS.textLight, letterSpacing: 1 },
    list: { padding: SPACING.m },
    itemContainer: { flexDirection: 'row', marginBottom: SPACING.l },
    itemImage: { width: 100, height: 133, backgroundColor: '#F9F9F9' },
    itemDetails: { flex: 1, paddingLeft: SPACING.m, justifyContent: 'space-between', paddingVertical: 4 },
    itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    itemName: { fontSize: 14, color: COLORS.text, width: '90%', lineHeight: 20 },
    itemPrice: { fontSize: 14, fontWeight: 'bold', color: COLORS.text, marginTop: 4 },
    quantityContainer: { marginTop: SPACING.s },
    quantityLabel: { fontSize: 12, color: COLORS.textLight },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyText: { fontSize: 16, color: COLORS.text, marginTop: SPACING.m, marginBottom: SPACING.l, letterSpacing: 0.5 },
    shopButton: { paddingVertical: SPACING.m, paddingHorizontal: SPACING.xl, backgroundColor: COLORS.primary },
    shopButtonText: { color: COLORS.textInverse, fontWeight: 'bold', fontSize: 12, letterSpacing: 1 },
    footer: { padding: SPACING.m, borderTopWidth: 1, borderTopColor: '#F5F5F5' },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.m, alignItems: 'flex-end' },
    totalLabel: { fontSize: 12, fontWeight: 'bold', color: COLORS.text, letterSpacing: 1 },
    totalAmount: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
    checkoutButton: { backgroundColor: COLORS.primary, height: 50, justifyContent: 'center', alignItems: 'center' },
    checkoutText: { color: COLORS.textInverse, fontWeight: 'bold', fontSize: 14, letterSpacing: 1 },
    suggestionsContainer: {
        marginTop: SPACING.xl, marginBottom: SPACING.l, borderTopWidth: 1,
        borderTopColor: '#F5F5F5', paddingTop: SPACING.l,
    },
    suggestionsTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: SPACING.m, color: COLORS.text },
    suggestionCard: { marginRight: SPACING.m, width: 120 },
    suggestionImage: { width: 120, height: 120, backgroundColor: '#F9F9F9', marginBottom: SPACING.s, borderRadius: 4 },
    suggestionName: { fontSize: 12, color: COLORS.text, marginBottom: 2 },
    suggestionPrice: { fontSize: 12, fontWeight: 'bold', color: COLORS.text },
});
