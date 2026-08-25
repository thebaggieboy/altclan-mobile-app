import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    FlatList,
    SafeAreaView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import ProductCard from '../../components/ProductCard';
import { ProductCardSkeleton } from '../../components/SkeletonLoader';
import { COLORS, SPACING } from '../../constants/theme';
import { useFavorites } from '../../context/FavoritesContext';
import { fetchProductById } from '../../services/products';

export default function FavoritesScreen() {
    const [favoriteProducts, setFavoriteProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { favorites } = useFavorites();
    const router = useRouter();

    useEffect(() => {
        loadFavorites();
    }, [favorites]);

    const loadFavorites = async () => {
        try {
            const products = await Promise.all(
                favorites.map((id) => fetchProductById(id.toString()))
            );
            setFavoriteProducts(products.filter(Boolean));
        } catch (error) {
            console.error('Failed to load favorites', error);
        } finally {
            setLoading(false);
        }
    };

    const renderProduct = ({ item }: { item: any }) => (
        <ProductCard product={item} onPress={() => router.push(`/${item.id}`)} />
    );

    const renderEmpty = () => (
        <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>NO FAVORITES</Text>
            <Text style={styles.emptyText}>
                Items you save will appear here
            </Text>
        </View>
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>WISHLIST</Text>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: SPACING.m }}>
                    {Array.from({ length: 4 }).map((_, i) => (
                        <ProductCardSkeleton key={i} style={{ width: '48%' }} />
                    ))}
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Simple Header */}
            <View style={styles.header}>
                <Text style={styles.title}>WISHLIST</Text>
            </View>

            {/* Favorites Grid */}
            <FlatList
                data={favoriteProducts}
                renderItem={renderProduct}
                keyExtractor={(item) => item.id.toString()}
                numColumns={2}
                columnWrapperStyle={favoriteProducts.length > 0 ? styles.row : undefined}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={renderEmpty}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingHorizontal: SPACING.m,
        paddingVertical: SPACING.m,
        alignItems: 'center',
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
        letterSpacing: 2,
        textTransform: 'uppercase',
    },
    list: {
        paddingHorizontal: SPACING.s,
        flexGrow: 1,
    },
    row: {
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.xs,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: SPACING.xl,
        paddingTop: 100,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SPACING.s,
        letterSpacing: 1,
    },
    emptyText: {
        fontSize: 14,
        color: COLORS.textLight,
        textAlign: 'center',
    },
});
