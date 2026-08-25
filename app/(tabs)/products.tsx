import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import ProductCard from '../../components/ProductCard';
import { ProductCardSkeleton } from '../../components/SkeletonLoader';
import { COLORS, SPACING } from '../../constants/theme';
import { fetchProducts } from '../../services/products';

export default function ProductsScreen() {
    const router = useRouter();
    const [products, setProducts] = useState<any[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeFilter, setActiveFilter] = useState('All');
    const [categories, setCategories] = useState<string[]>(['All']);

    useEffect(() => {
        loadProducts();
    }, []);

    useEffect(() => {
        filterProducts();
    }, [activeFilter, products]);

    const loadProducts = async () => {
        try {
            const data = await fetchProducts();
            const productList = data || [];
            setProducts(productList);

            // Extract real categories from product data
            const cats = new Set<string>();
            productList.forEach((p: any) => {
                if (p.category) cats.add(p.category);
                if (p.merchandise_type) cats.add(p.merchandise_type);
            });
            setCategories(['All', ...Array.from(cats).filter(Boolean)]);
        } catch (error) {
            console.error('Failed to load products', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const filterProducts = () => {
        if (activeFilter === 'All') {
            setFilteredProducts(products);
        } else {
            const filtered = products.filter(p =>
                p.category?.toLowerCase() === activeFilter.toLowerCase() ||
                p.merchandise_type?.toLowerCase() === activeFilter.toLowerCase() ||
                p.merchandise_name?.toLowerCase().includes(activeFilter.toLowerCase()) ||
                p.brand_name?.toLowerCase() === activeFilter.toLowerCase()
            );
            setFilteredProducts(filtered.length > 0 ? filtered : products);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadProducts();
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>PRODUCTS</Text>
                </View>
                <View style={styles.grid}>
                    {Array.from({ length: 6 }).map((_, i) => (
                        <ProductCardSkeleton key={i} style={{ width: '48%' }} />
                    ))}
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>PRODUCTS</Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/search')}>
                    <Ionicons name="search-outline" size={22} color={COLORS.text} />
                </TouchableOpacity>
            </View>

            {/* Dynamic Filter Chips */}
            {categories.length > 1 && (
                <View style={styles.filterContainer}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.filterScroll}
                    >
                        {categories.map((filter) => (
                            <TouchableOpacity
                                key={filter}
                                style={[
                                    styles.filterButton,
                                    activeFilter === filter && styles.filterButtonActive
                                ]}
                                onPress={() => setActiveFilter(filter)}
                            >
                                <Text style={[
                                    styles.filterText,
                                    activeFilter === filter && styles.filterTextActive
                                ]}>
                                    {filter}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            )}

            <FlatList
                data={filteredProducts}
                keyExtractor={(item) => item.id.toString()}
                numColumns={2}
                columnWrapperStyle={styles.row}
                renderItem={({ item }) => (
                    <View style={styles.itemContainer}>
                        <ProductCard
                            product={item}
                            onPress={() => router.push(`/${item.id}`)}
                        />
                    </View>
                )}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="bag-outline" size={48} color="#ccc" />
                        <Text style={styles.emptyText}>No products found</Text>
                    </View>
                }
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
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '900',
        letterSpacing: 2,
        color: COLORS.text,
    },
    filterContainer: {
        paddingBottom: SPACING.s,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    filterScroll: {
        paddingHorizontal: SPACING.m,
    },
    filterButton: {
        paddingHorizontal: SPACING.l,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#f5f5f5',
        marginRight: SPACING.s,
    },
    filterButtonActive: {
        backgroundColor: COLORS.text,
    },
    filterText: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.text,
    },
    filterTextActive: {
        color: '#fff',
    },
    list: {
        padding: SPACING.m,
        paddingTop: SPACING.m,
    },
    row: {
        justifyContent: 'space-between',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.m,
        paddingTop: SPACING.s,
    },
    itemContainer: {
        width: '48%',
    },
    emptyContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100,
    },
    emptyText: {
        fontSize: 14,
        color: COLORS.textLight,
        marginTop: SPACING.s,
    },
});
