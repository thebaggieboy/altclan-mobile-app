import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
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

const CATEGORIES = [
    'Sale', 'Gifts', 'New In', 'Clothing', 'Bags', 'Accessories',
    'Jewellery', 'Activewear', 'Homeware', 'Lingerie', 'Shoes',
    'Pre-owned', 'Trainers', 'Watches', 'Underwear & socks',
    'Caps', 'Neckpieces', 'Tees', 'Coats', 'Jackets', 'Jeans',
];

const GENDER_TABS = ['All', 'Women', 'Men'];

export default function SearchScreen() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [activeGender, setActiveGender] = useState('All');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    const performSearch = useCallback(async (query: string) => {
        if (!query.trim()) {
            setSearchResults([]);
            setHasSearched(false);
            return;
        }

        try {
            setLoading(true);
            setHasSearched(true);
            const response = await brandsApi.get(`/merchandises/?search=${encodeURIComponent(query.trim())}`);
            setSearchResults(response.data || []);
        } catch (error) {
            console.error('Search failed:', error);
            // Fallback: try fetching all and filtering client-side
            try {
                const response = await brandsApi.get('/merchandises/');
                const all = response.data || [];
                const filtered = all.filter((p: any) =>
                    p.merchandise_name?.toLowerCase().includes(query.toLowerCase()) ||
                    p.name?.toLowerCase().includes(query.toLowerCase()) ||
                    p.brand_name?.toLowerCase().includes(query.toLowerCase())
                );
                setSearchResults(filtered);
            } catch {
                setSearchResults([]);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    const handleCategoryPress = (category: string) => {
        setSearchQuery(category);
        performSearch(category);
    };

    const handleSubmit = () => {
        performSearch(searchQuery);
    };

    const handleClear = () => {
        setSearchQuery('');
        setSearchResults([]);
        setHasSearched(false);
    };

    const renderCategoryList = () => (
        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.categoryListContainer}
        >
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
                    <Text style={styles.loadingText}>Searching...</Text>
                </View>
            );
        }

        if (hasSearched && searchResults.length === 0) {
            return (
                <View style={styles.centerContent}>
                    <Ionicons name="search-outline" size={48} color={COLORS.textLight} />
                    <Text style={styles.emptyTitle}>No results found</Text>
                    <Text style={styles.emptySubtitle}>
                        Try a different search term or browse categories
                    </Text>
                </View>
            );
        }

        return (
            <FlatList
                data={searchResults}
                numColumns={2}
                columnWrapperStyle={styles.resultsRow}
                renderItem={({ item }) => (
                    <View style={styles.resultItem}>
                        <ProductCard
                            product={item}
                            onPress={() => router.push(`/${item.id}`)}
                        />
                    </View>
                )}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.resultsList}
                showsVerticalScrollIndicator={false}
            />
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
                        placeholder="Search all"
                        placeholderTextColor={COLORS.textLight}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        onSubmitEditing={handleSubmit}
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
                        onPress={() => setActiveGender(tab)}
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
