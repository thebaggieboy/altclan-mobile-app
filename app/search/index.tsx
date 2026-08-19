import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    FlatList,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import ProductCard from '../../components/ProductCard';
import { COLORS, SPACING } from '../../constants/theme';
import { fetchProducts } from '../../services/products';

export default function SearchScreen() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [results, setResults] = useState<any[]>([]);
    const [recentSearches, setRecentSearches] = useState(['Boots', 'Altclan', 'BaggieBoy', 'Jackets']);
    const [loading, setLoading] = useState(false);

    const handleSearch = async (text: string) => {
        setSearchQuery(text);
        if (text.length > 2) {
            setLoading(true);
            // Simulate search delay
            setTimeout(async () => {
                try {
                    const allProducts = await fetchProducts();
                    const filtered = allProducts.filter((p: any) =>
                        p.name.toLowerCase().includes(text.toLowerCase())
                    );
                    setResults(filtered);
                } catch (error) {
                    console.error(error);
                } finally {
                    setLoading(false);
                }
            }, 500);
        } else {
            setResults([]);
        }
    };

    const clearSearch = () => {
        setSearchQuery('');
        setResults([]);
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color={COLORS.textLight} />
                    <TextInput
                        style={styles.input}
                        placeholder="Search products, brands..."
                        placeholderTextColor={COLORS.textLight}
                        value={searchQuery}
                        onChangeText={handleSearch}
                        autoFocus
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={clearSearch}>
                            <Ionicons name="close-circle" size={20} color={COLORS.textLight} />
                        </TouchableOpacity>
                    )}
                </View>
                <TouchableOpacity onPress={() => router.back()} style={styles.cancelButton}>
                    <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.content}>
                {searchQuery.length === 0 ? (
                    <View>
                        <Text style={styles.sectionTitle}>Recent Searches</Text>
                        <View style={styles.tagsContainer}>
                            {recentSearches.map((term, index) => (
                                <TouchableOpacity
                                    key={index}
                                    style={styles.tag}
                                    onPress={() => handleSearch(term)}
                                >
                                    <Text style={styles.tagText}>{term}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={[styles.sectionTitle, { marginTop: SPACING.xl }]}>Trending Now</Text>
                        <View style={styles.tagsContainer}>
                            <TouchableOpacity style={styles.tag} onPress={() => handleSearch('Streetwear')}>
                                <Text style={styles.tagText}>Streetwear</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.tag} onPress={() => handleSearch('Vintage')}>
                                <Text style={styles.tagText}>Vintage</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.tag} onPress={() => handleSearch('Accessories')}>
                                <Text style={styles.tagText}>Accessories</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ) : (
                    <FlatList
                        data={results}
                        keyExtractor={(item) => item.id.toString()}
                        numColumns={2}
                        columnWrapperStyle={styles.row}
                        renderItem={({ item }) => (
                            <ProductCard
                                product={item}
                                onPress={() => router.push(`/${item.id}`)}
                            />
                        )}
                        ListEmptyComponent={
                            !loading ? (
                                <View style={styles.emptyContainer}>
                                    <Text style={styles.emptyText}>No results found for "{searchQuery}"</Text>
                                </View>
                            ) : null
                        }
                    />
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: SPACING.m,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 8,
        paddingHorizontal: SPACING.s,
        height: 40,
    },
    input: {
        flex: 1,
        marginLeft: SPACING.s,
        fontSize: 14,
        color: COLORS.text,
    },
    cancelButton: {
        marginLeft: SPACING.m,
    },
    cancelText: {
        color: COLORS.text,
        fontWeight: '600',
    },
    content: {
        flex: 1,
        padding: SPACING.m,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: SPACING.m,
        color: COLORS.text,
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SPACING.s,
    },
    tag: {
        backgroundColor: '#F0F0F0',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    tagText: {
        color: COLORS.text,
        fontWeight: '500',
        fontSize: 14,
    },
    row: {
        justifyContent: 'space-between',
    },
    emptyContainer: {
        padding: SPACING.xl,
        alignItems: 'center',
    },
    emptyText: {
        color: COLORS.textLight,
        fontSize: 16,
    },
});
