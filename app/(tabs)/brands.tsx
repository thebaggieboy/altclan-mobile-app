import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Image,
    RefreshControl,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { BrandCardSkeleton } from '../../components/SkeletonLoader';
import { COLORS, SPACING } from '../../constants/theme';
import { fetchBrands } from '../../services/brands';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - SPACING.m * 3) / 2;

export default function BrandsScreen() {
    const [brands, setBrands] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const router = useRouter();

    useEffect(() => {
        loadBrands();
    }, []);

    const loadBrands = async () => {
        try {
            const data = await fetchBrands();
            setBrands(data || []);
        } catch (error) {
            console.error('Failed to load brands', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadBrands();
    };

    const getBrandImage = (brand: any): string | null => {
        if (!brand) return null;
        const url =
            brand.logo ||
            brand.brand_logo ||
            brand.avatar ||
            brand.image ||
            brand.profile?.logo ||
            brand.profile?.avatar ||
            brand.profile?.brand_logo ||
            '';
        if (!url || typeof url !== 'string') return null;
        return url.replace('http://', 'https://');
    };

    const renderBrandCard = ({ item }: { item: any }) => {
        const imageUrl = getBrandImage(item);
        const brandName = item.brand_name || item.username || item.name || '';
        const brandType = item.brand_type || item.profile?.brand_type || '';

        return (
            <TouchableOpacity
                style={styles.card}
                onPress={() => router.push(`/brands/${item.id}`)}
                activeOpacity={0.9}
            >
                {/* Card Image */}
                {imageUrl ? (
                    <Image source={{ uri: imageUrl }} style={styles.cardImage} resizeMode="cover" />
                ) : (
                    <View style={[styles.cardImage, styles.cardImagePlaceholder]}>
                        <Ionicons name="storefront-outline" size={40} color="#ccc" />
                    </View>
                )}

                {/* Gradient overlay */}
                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.75)']}
                    style={styles.cardGradient}
                >
                    {/* Logo circle in bottom-left */}
                    <View style={styles.logoCircle}>
                        {imageUrl ? (
                            <Image source={{ uri: imageUrl }} style={styles.logoImage} />
                        ) : (
                            <Text style={styles.logoInitial}>
                                {brandName[0]?.toUpperCase() || 'B'}
                            </Text>
                        )}
                    </View>

                    <View style={styles.cardInfo}>
                        <Text style={styles.cardName} numberOfLines={1}>{brandName}</Text>
                        {brandType ? (
                            <Text style={styles.cardType} numberOfLines={1}>{brandType}</Text>
                        ) : null}
                    </View>
                </LinearGradient>
            </TouchableOpacity>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>BRANDS</Text>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: SPACING.m, paddingTop: SPACING.s }}>
                    {Array.from({ length: 6 }).map((_, i) => (
                        <BrandCardSkeleton key={i} style={{ width: CARD_WIDTH }} />
                    ))}
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>BRANDS</Text>
                <Text style={styles.headerCount}>{brands.length} brands</Text>
            </View>

            <FlatList
                data={brands}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderBrandCard}
                numColumns={2}
                columnWrapperStyle={styles.row}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="storefront-outline" size={48} color="#ccc" />
                        <Text style={styles.emptyText}>No brands yet</Text>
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
        padding: SPACING.m,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '900',
        letterSpacing: 2,
        color: COLORS.text,
    },
    headerCount: {
        fontSize: 13,
        color: COLORS.textLight,
        fontWeight: '500',
    },
    list: {
        paddingHorizontal: SPACING.m,
        paddingBottom: 20,
    },
    row: {
        justifyContent: 'space-between',
        marginBottom: SPACING.m,
    },
    card: {
        width: CARD_WIDTH,
        height: CARD_WIDTH * 1.25,
        borderRadius: 14,
        overflow: 'hidden',
        backgroundColor: '#f0f0f0',
    },
    cardImage: {
        width: '100%',
        height: '100%',
    },
    cardImagePlaceholder: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
    },
    cardGradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: SPACING.s,
        paddingTop: 40,
        flexDirection: 'row',
        alignItems: 'flex-end',
    },
    logoCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        marginRight: 8,
        borderWidth: 1.5,
        borderColor: 'rgba(255,255,255,0.6)',
    },
    logoImage: {
        width: '100%',
        height: '100%',
    },
    logoInitial: {
        fontSize: 14,
        fontWeight: '800',
        color: COLORS.text,
    },
    cardInfo: {
        flex: 1,
    },
    cardName: {
        fontSize: 14,
        fontWeight: '800',
        color: '#fff',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    cardType: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.7)',
        fontWeight: '500',
        marginTop: 1,
    },
    emptyContainer: {
        flex: 1,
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
