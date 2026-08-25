import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import ProductCard from '../../components/ProductCard';
import { COLORS, SPACING } from '../../constants/theme';
import { brandsApi } from '../../services/api';
import { fetchBrands } from '../../services/brands';

const CATEGORIES = [
    'Sale', 'Gifts', 'New In', 'Clothing', 'Bags', 'Accessories',
    'Jewellery', 'Activewear', 'Homeware', 'Lingerie', 'Shoes',
    'Pre-owned', 'Trainers', 'Watches', 'Underwear & socks',
    'Caps', 'Neckpieces', 'Tees', 'Coats', 'Jackets', 'Jeans',
];

const GENDER_TABS = ['All', 'Women', 'Men'];
const FILTER_TABS = ['All', 'Products', 'Brands', 'Categories'];

export default function SearchScreen() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [activeGender, setActiveGender] = useState('All');
    const [activeFilter, setActiveFilter] = useState('All');

    const [matchedProducts, setMatchedProducts] = useState<any[]>([]);
    const [matchedBrands, setMatchedBrands] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    const performSearch = useCallback(async (query: string, gender: string = activeGender, filter: string = activeFilter) => {
        const q = query.trim().toLowerCase();
        if (!q) {
            setMatchedProducts([]);
            setMatchedBrands([]);
            setHasSearched(false);
            return;
        }

        try {
            setLoading(true);
            setHasSearched(true);

            // Fetch merchandise and brands in parallel
            const [merchRes, brandsList] = await Promise.all([
                brandsApi.get('/merchandises/').catch(() => ({ data: [] })),
                fetchBrands().catch(() => []),
            ]);

            const allProducts = merchRes.data || [];
            const allBrands = brandsList || [];

            // 1. Filter Products by Product Name, Brand Name, Category, merchandise_type, description
            const filteredProducts = allProducts.filter((p: any) => {
                const name = (p.merchandise_name || p.name || '').toLowerCase();
                const brand = (p.brand_name || '').toLowerCase();
                const category = (p.category || p.merchandise_type || '').toLowerCase();
                const desc = (p.description || '').toLowerCase();

                const matchesQuery =
                    name.includes(q) ||
                    brand.includes(q) ||
                    category.includes(q) ||
                    desc.includes(q);

                if (!matchesQuery) return false;

                // Gender filter
                if (gender !== 'All') {
                    const targetGender = gender.toLowerCase();
                    const pCat = category.toLowerCase();
                    const pGender = (p.gender || '').toLowerCase();

                    if (targetGender === 'women' && (pGender.includes('women') || pCat.includes('women') || pCat.includes('female'))) return true;
                    if (targetGender === 'men' && (pGender.includes('men') || pCat.includes('men') || pCat.includes('male'))) return true;
                    return false;
                }

                return true;
            });

            // 2. Filter Brands by Brand Name, Username, Bio/Description
            const filteredBrands = allBrands.filter((b: any) => {
                const bName = (b.brand_name || b.username || '').toLowerCase();
                const bBio = (b.bio || b.description || '').toLowerCase();
                return bName.includes(q) || bBio.includes(q);
            });

            setMatchedProducts(filteredProducts);
            setMatchedBrands(filteredBrands);
        } catch (error) {
            console.error('Search failed:', error);
        } finally {
            setLoading(false);
        }
    }, [activeGender, activeFilter]);

    const handleQueryChange = (text: string) => {
        setSearchQuery(text);
        performSearch(text, activeGender, activeFilter);
    };

    const handleCategoryPress = (category: string) => {
        setSearchQuery(category);
        performSearch(category, activeGender, activeFilter);
    };

    const handleGenderTabPress = (gender: string) => {
        setActiveGender(gender);
        if (searchQuery) {
            performSearch(searchQuery, gender, activeFilter);
        }
    };

    const handleFilterTabPress = (filter: string) => {
        setActiveFilter(filter);
    };

    const handleClear = () => {
        setSearchQuery('');
        setMatchedProducts([]);
        setMatchedBrands([]);
        setHasSearched(false);
    };

    const getBrandLogo = (brand: any) => {
        const url = brand.logo || brand.brand_logo || brand.avatar || brand.image || brand.profile?.logo || brand.profile?.avatar || null;
        if (!url || typeof url !== 'string') return null;
        return url.replace('http://', 'https://');
    };

    const renderCategoryList = () => (
        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.categoryListContainer}
        >
            <Text style={styles.sectionHeaderTitle}>POPULAR CATEGORIES</Text>
            {CATEGORIES.map((category, index) => (
                <TouchableOpacity
                    key={index}
                    style={styles.categoryRow}
                    onPress={() => handleCategoryPress(category)}
                    activeOpacity={0.6}
                >
                    <Text style={styles.categoryText}>{category}</Text>
                    <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
                </TouchableOpacity>
            ))}
        </ScrollView>
    );

    const renderSearchResults = () => {
        if (loading) {
            return (
                <View style={styles.centerContent}>
                    <ActivityIndicator size="large" color={COLORS.text} />
                    <Text style={styles.loadingText}>Searching products and brands...</Text>
                </View>
            );
        }

        const showProducts = activeFilter === 'All' || activeFilter === 'Products' || activeFilter === 'Categories';
        const showBrands = activeFilter === 'All' || activeFilter === 'Brands';

        const hasProducts = showProducts && matchedProducts.length > 0;
        const hasBrands = showBrands && matchedBrands.length > 0;

        if (hasSearched && !hasProducts && !hasBrands) {
            return (
                <View style={styles.centerContent}>
                    <Ionicons name="search-outline" size={48} color={COLORS.textLight} />
                    <Text style={styles.emptyTitle}>No results found for "{searchQuery}"</Text>
                    <Text style={styles.emptySubtitle}>
                        Try searching by brand name, product, or fashion category
                    </Text>
                </View>
            );
        }

        return (
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.resultsScrollContent}>
                {/* ════ MATCHED BRANDS SECTION ════ */}
                {hasBrands && (
                    <View style={styles.brandResultsSection}>
                        <Text style={styles.resultsSectionTitle}>BRANDS ({matchedBrands.length})</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 8 }}>
                            {matchedBrands.map((brand) => {
                                const logoUrl = getBrandLogo(brand);
                                const bName = brand.brand_name || brand.username || 'Brand';
                                return (
                                    <TouchableOpacity
                                        key={brand.id}
                                        style={styles.brandResultCard}
                                        onPress={() => router.push(`/brands/${brand.id}`)}
                                        activeOpacity={0.8}
                                    >
                                        <View style={styles.brandAvatarContainer}>
                                            {logoUrl ? (
                                                <Image source={{ uri: logoUrl }} style={styles.brandAvatarImage} resizeMode="contain" />
                                            ) : (
                                                <View style={styles.brandAvatarFallback}>
                                                    <Text style={styles.brandAvatarInitial}>{bName[0].toUpperCase()}</Text>
                                                </View>
                                            )}
                                        </View>
                                        <Text style={styles.brandResultName} numberOfLines={1}>{bName}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    </View>
                )}

                {/* ════ MATCHED PRODUCTS SECTION ════ */}
                {hasProducts && (
                    <View style={styles.productResultsSection}>
                        <Text style={styles.resultsSectionTitle}>PRODUCTS ({matchedProducts.length})</Text>
                        <View style={styles.productGrid}>
                            {matchedProducts.map((item) => (
                                <View key={item.id} style={styles.resultItem}>
                                    <ProductCard
                                        product={item}
                                        onPress={() => router.push(`/${item.id}`)}
                                    />
                                </View>
                            ))}
                        </View>
                    </View>
                )}
            </ScrollView>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>SEARCH</Text>
            </View>

            {/* Search Input */}
            <View style={styles.searchContainer}>
                <View style={styles.searchInputWrapper}>
                    <Ionicons name="search" size={18} color={COLORS.textLight} style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search product, brand, or category..."
                        placeholderTextColor={COLORS.textLight}
                        value={searchQuery}
                        onChangeText={handleQueryChange}
                        returnKeyType="search"
                        autoCapitalize="none"
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
                            <Ionicons name="close-circle" size={18} color={COLORS.textLight} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Gender Tabs */}
            <View style={styles.genderTabs}>
                {GENDER_TABS.map((tab) => (
                    <TouchableOpacity
                        key={tab}
                        style={[
                            styles.genderTab,
                            activeGender === tab && styles.genderTabActive,
                        ]}
                        onPress={() => handleGenderTabPress(tab)}
                    >
                        <Text
                            style={[
                                styles.genderTabText,
                                activeGender === tab && styles.genderTabTextActive,
                            ]}
                        >
                            {tab}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Filter Pills (All / Products / Brands / Categories) when searching */}
            {hasSearched && (
                <View style={styles.filterPillsRow}>
                    {FILTER_TABS.map((ftab) => (
                        <TouchableOpacity
                            key={ftab}
                            style={[styles.filterPill, activeFilter === ftab && styles.filterPillActive]}
                            onPress={() => handleFilterTabPress(ftab)}
                        >
                            <Text style={[styles.filterPillText, activeFilter === ftab && styles.filterPillTextActive]}>
                                {ftab}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {/* Content: Categories or Search Results */}
            {hasSearched ? renderSearchResults() : renderCategoryList()}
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
        paddingTop: SPACING.l,
        paddingBottom: SPACING.s,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '900',
        color: COLORS.text,
        letterSpacing: 1,
    },
    searchContainer: {
        paddingHorizontal: SPACING.m,
        paddingBottom: SPACING.m,
    },
    searchInputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 8,
        paddingHorizontal: SPACING.m,
        height: 44,
    },
    searchIcon: {
        marginRight: SPACING.s,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: COLORS.text,
        height: '100%',
    },
    clearButton: {
        padding: 4,
    },
    genderTabs: {
        flexDirection: 'row',
        paddingHorizontal: SPACING.m,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        marginBottom: SPACING.s,
    },
    genderTab: {
        paddingBottom: SPACING.s,
        marginRight: SPACING.l,
    },
    genderTabActive: {
        borderBottomWidth: 2,
        borderBottomColor: COLORS.text,
    },
    genderTabText: {
        fontSize: 15,
        fontWeight: '500',
        color: COLORS.textLight,
    },
    genderTabTextActive: {
        color: COLORS.text,
        fontWeight: '700',
    },
    categoryListContainer: {
        paddingHorizontal: SPACING.m,
    },
    categoryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#F0F0F0',
    },
    categoryText: {
        fontSize: 16,
        fontWeight: '400',
        color: COLORS.text,
    },
    centerContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: SPACING.xl,
    },
    loadingText: {
        marginTop: SPACING.m,
        fontSize: 14,
        color: COLORS.textLight,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
        marginTop: SPACING.m,
    },
    emptySubtitle: {
        fontSize: 14,
        color: COLORS.textLight,
        textAlign: 'center',
        marginTop: SPACING.s,
    },
    filterPillsRow: {
        flexDirection: 'row',
        paddingHorizontal: SPACING.m,
        gap: 8,
        marginBottom: SPACING.m,
    },
    filterPill: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 16,
        backgroundColor: '#F5F5F5',
    },
    filterPillActive: {
        backgroundColor: '#000',
    },
    filterPillText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.textLight,
    },
    filterPillTextActive: {
        color: '#FFF',
    },
    sectionHeaderTitle: {
        fontSize: 12,
        fontWeight: '800',
        color: COLORS.textLight,
        letterSpacing: 1,
        marginBottom: SPACING.s,
        marginTop: SPACING.xs,
    },
    resultsScrollContent: {
        paddingHorizontal: SPACING.m,
        paddingBottom: SPACING.xl,
    },
    brandResultsSection: {
        marginBottom: SPACING.l,
    },
    resultsSectionTitle: {
        fontSize: 13,
        fontWeight: '800',
        color: COLORS.text,
        letterSpacing: 1,
        marginBottom: 6,
    },
    brandResultCard: {
        alignItems: 'center',
        width: 80,
    },
    brandAvatarContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#F5F5F5',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 6,
        borderWidth: 1,
        borderColor: '#EFEFEF',
        overflow: 'hidden',
    },
    brandAvatarImage: {
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    brandAvatarFallback: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    brandAvatarInitial: {
        color: '#FFF',
        fontSize: 20,
        fontWeight: '900',
    },
    brandResultName: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.text,
        textAlign: 'center',
    },
    productResultsSection: {
        marginTop: SPACING.xs,
    },
    productGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: SPACING.s,
    },
    resultsList: {
        paddingHorizontal: SPACING.m,
        paddingTop: SPACING.m,
    },
    resultsRow: {
        justifyContent: 'space-between',
    },
    resultItem: {
        width: '48%',
        marginBottom: SPACING.m,
    },
});
