import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    FlatList,
    Image,
    LayoutAnimation,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    UIManager,
    View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ProductCard from '../../components/ProductCard';
import { DetailSkeleton } from '../../components/SkeletonLoader';
import { COLORS, SPACING } from '../../constants/theme';
import { brandsApi } from '../../services/api';
import { fetchBrandById, fetchBrands } from '../../services/brands';
import { notifyBrandFollowed } from '../../services/notifications';
import { isBrandProductMatch } from '../../utils/brand';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { width, height } = Dimensions.get('window');
const HERO_HEIGHT = height * 0.42;
const AVATAR_SIZE = 88;
const TAB_BAR_HEIGHT = 48;

const fetchBrandDetails = async (id: string) => {
    try {
        const direct = await fetchBrandById(id);
        if (direct && (direct.brand_name || direct.username || direct.name || direct.email)) {
            return direct;
        }
    } catch (e) {
        // Fallback below
    }

    try {
        const allBrands = await fetchBrands();
        const found = allBrands.find((b: any) =>
            String(b.id) === String(id) ||
            String(b.brand_id) === String(id) ||
            (b.brand_name && b.brand_name.toLowerCase() === String(id).toLowerCase()) ||
            (b.username && b.username.toLowerCase() === String(id).toLowerCase())
        );
        if (found) return found;
    } catch (e) {
        // Fallback below
    }

    try {
        const response = await brandsApi.get('/merchandises/');
        const allProducts = response.data || [];
        const productMatch = allProducts.find((p: any) =>
            String(p.user) === String(id) ||
            String(p.brand) === String(id) ||
            (p.brand_name && p.brand_name.toLowerCase() === String(id).toLowerCase())
        );
        if (productMatch) {
            return {
                id: id,
                brand_name: productMatch.brand_name || productMatch.vendor || 'Brand',
                logo: productMatch.display_image || productMatch.image,
                brand_bio: productMatch.merchandise_description || 'Independent brand on Altclan.',
            };
        }
    } catch (e) {}

    return { id: id, brand_name: typeof id === 'string' && isNaN(Number(id)) ? id : 'Brand', brand_bio: 'Independent brand on Altclan.' };
};

const fetchBrandProducts = async (brandId: string, brandData: any) => {
    try {
        const response = await brandsApi.get('/merchandises/');
        const all = response.data || [];
        const matchTarget = { id: brandId, ...brandData };
        return all.filter((product: any) => isBrandProductMatch(product, matchTarget));
    } catch (e) { return []; }
};

export default function BrandDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const [brand, setBrand] = useState<any>(null);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'shop' | 'gallery'>('shop');
    const [isFollowing, setIsFollowing] = useState(false);

    // Animation values
    const scrollY = useRef(new Animated.Value(0)).current;
    const headerOpacity = useRef(new Animated.Value(0)).current;
    const contentSlide = useRef(new Animated.Value(40)).current;
    const contentOpacity = useRef(new Animated.Value(0)).current;
    const avatarScale = useRef(new Animated.Value(0.6)).current;
    const avatarOpacity = useRef(new Animated.Value(0)).current;
    const statsOpacity = useRef(new Animated.Value(0)).current;
    const statsSlide = useRef(new Animated.Value(20)).current;
    const followScale = useRef(new Animated.Value(1)).current;
    const tabUnderlineX = useRef(new Animated.Value(0)).current;
    const cardAnimations = useRef<Animated.Value[]>([]).current;

    useEffect(() => {
        if (id) loadData(id as string);
    }, [id]);

    const loadData = async (brandId: string) => {
        try {
            const brandData = await fetchBrandDetails(brandId);
            setBrand(brandData);
            const productsData = await fetchBrandProducts(brandId, brandData);
            setProducts(productsData);

            // Create card animations
            productsData.forEach((_: any, i: number) => {
                if (!cardAnimations[i]) {
                    cardAnimations[i] = new Animated.Value(0);
                }
            });
        } catch (error) {
            console.error('Failed to load brand data', error);
        } finally {
            setLoading(false);
            // Start entrance sequence
            setTimeout(runEntranceAnimation, 100);
        }
    };

    const runEntranceAnimation = () => {
        Animated.sequence([
            // 1. Avatar pops in
            Animated.parallel([
                Animated.spring(avatarScale, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
                Animated.timing(avatarOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
            ]),
            // 2. Content slides up
            Animated.parallel([
                Animated.timing(contentOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
                Animated.spring(contentSlide, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true }),
            ]),
            // 3. Stats row fades in
            Animated.parallel([
                Animated.timing(statsOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
                Animated.spring(statsSlide, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true }),
            ]),
        ]).start(() => {
            // 4. Stagger product cards
            const staggerAnims = cardAnimations.map((anim, i) =>
                Animated.timing(anim, { toValue: 1, duration: 300, delay: i * 80, useNativeDriver: true })
            );
            Animated.stagger(80, staggerAnims).start();
        });
    };

    const handleTabSwitch = (tab: 'shop' | 'gallery') => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setActiveTab(tab);
        Animated.spring(tabUnderlineX, {
            toValue: tab === 'shop' ? 0 : 1,
            tension: 60,
            friction: 10,
            useNativeDriver: true,
        }).start();
    };

    const handleFollow = async () => {
        Animated.sequence([
            Animated.spring(followScale, { toValue: 0.85, tension: 200, friction: 10, useNativeDriver: true }),
            Animated.spring(followScale, { toValue: 1, tension: 100, friction: 6, useNativeDriver: true }),
        ]).start();

        const nextFollowingState = !isFollowing;
        setIsFollowing(nextFollowingState);

        try {
            if (id) {
                await AsyncStorage.setItem(`follow_brand_${id}`, nextFollowingState ? 'true' : 'false');
            }
            if (nextFollowingState) {
                await notifyBrandFollowed(brandName);
            }
        } catch (e) {
            console.error('Follow state save error:', e);
        }
    };

    const getBrandImage = (b: any): string => {
        if (!b) return '';
        const url =
            b.logo ||
            b.brand_logo ||
            b.avatar ||
            b.image ||
            b.profile?.logo ||
            b.profile?.avatar ||
            b.profile?.brand_logo ||
            (products.length > 0 ? (products[0].display_image || products[0].image) : '') ||
            '';
        return url ? String(url).replace('http://', 'https://') : '';
    };

    const getProductImage = (p: any): string => {
        if (p.images && Array.isArray(p.images) && p.images.length > 0) {
            const img = p.images[0];
            const url = typeof img === 'string' ? img : img?.image_url || '';
            return url.replace('http://', 'https://');
        }
        if (p.display_image) return p.display_image.replace('http://', 'https://');
        if (p.image) return p.image.replace('http://', 'https://');
        return '';
    };

    // Parallax and header interpolations
    const heroTranslateY = scrollY.interpolate({
        inputRange: [-100, 0, HERO_HEIGHT],
        outputRange: [-50, 0, HERO_HEIGHT * 0.4],
        extrapolate: 'clamp',
    });
    const heroScale = scrollY.interpolate({
        inputRange: [-200, 0],
        outputRange: [1.4, 1],
        extrapolate: 'clamp',
    });
    const headerBgOpacity = scrollY.interpolate({
        inputRange: [HERO_HEIGHT - 120, HERO_HEIGHT - 60],
        outputRange: [0, 1],
        extrapolate: 'clamp',
    });
    const headerTitleOpacity = scrollY.interpolate({
        inputRange: [HERO_HEIGHT - 80, HERO_HEIGHT - 30],
        outputRange: [0, 1],
        extrapolate: 'clamp',
    });

    // Tab underline position
    const underlineTranslateX = tabUnderlineX.interpolate({
        inputRange: [0, 1],
        outputRange: [0, (width - SPACING.m * 2) / 2],
    });

    if (loading) {
        return <DetailSkeleton />;
    }

    if (!brand) {
        return (
            <View style={styles.center}>
                <Ionicons name="storefront-outline" size={48} color="#ccc" />
                <Text style={{ marginTop: 12, fontSize: 16, color: '#999' }}>Brand not found</Text>
            </View>
        );
    }

    const brandName = brand.brand_name || brand.username || brand.name || (brand.email ? brand.email.split('@')[0] : 'Brand');
    const brandType = brand.brand_type || brand.merchandise_type || brand.profile?.brand_type || 'Streetwear & Lifestyle';
    const brandBio = brand.brand_bio || brand.bio || brand.profile?.bio || brand.merchandise_description || 'Independent brand on Altclan.';
    const brandImage = getBrandImage(brand);

    const renderShopGrid = () => (
        <FlatList
            data={products}
            numColumns={2}
            scrollEnabled={false}
            keyExtractor={(item) => item.id.toString()}
            columnWrapperStyle={styles.productRow}
            contentContainerStyle={{ paddingHorizontal: SPACING.m, paddingTop: SPACING.m }}
            renderItem={({ item, index }) => {
                const anim = cardAnimations[index] || new Animated.Value(1);
                return (
                    <Animated.View style={[styles.productItem, {
                        opacity: anim,
                        transform: [{
                            translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }),
                        }],
                    }]}>
                        <ProductCard product={item} onPress={() => router.push(`/${item.id}`)} />
                    </Animated.View>
                );
            }}
            ListEmptyComponent={
                <View style={styles.emptyState}>
                    <Ionicons name="bag-outline" size={44} color="#ddd" />
                    <Text style={styles.emptyText}>No products yet</Text>
                    <Text style={styles.emptySubtext}>This brand hasn't added any products.</Text>
                </View>
            }
        />
    );

    const renderGalleryGrid = () => {
        const galleryImages = products
            .map(p => ({ id: p.id, image: getProductImage(p), name: p.merchandise_name || p.name }))
            .filter(g => g.image);

        if (galleryImages.length === 0) {
            return (
                <View style={styles.emptyState}>
                    <Ionicons name="camera-outline" size={44} color="#ddd" />
                    <Text style={styles.emptyText}>No gallery images</Text>
                    <Text style={styles.emptySubtext}>Product images will appear here.</Text>
                </View>
            );
        }

        return (
            <View style={styles.galleryGrid}>
                {galleryImages.map((item, index) => {
                    // Alternate between large and small tiles
                    const isLarge = index % 3 === 0;
                    return (
                        <TouchableOpacity
                            key={item.id}
                            style={[styles.galleryTile, isLarge && styles.galleryTileLarge]}
                            activeOpacity={0.85}
                            onPress={() => router.push(`/${item.id}`)}
                        >
                            <Image source={{ uri: item.image }} style={styles.galleryImage} resizeMode="cover" />
                            <LinearGradient
                                colors={['transparent', 'rgba(0,0,0,0.6)']}
                                style={styles.galleryOverlay}
                            >
                                <Text style={styles.galleryLabel} numberOfLines={1}>{item.name}</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    );
                })}
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar barStyle="light-content" />

            {/* Scroll-reactive solid header */}
            <Animated.View style={[styles.stickyHeader, { opacity: headerBgOpacity }]}>
                <View style={styles.stickyHeaderInner}>
                    <Text style={styles.stickyHeaderTitle} numberOfLines={1}>{brandName}</Text>
                </View>
            </Animated.View>

            {/* Floating action buttons (always visible) */}
            <View style={styles.floatingHeader}>
                <TouchableOpacity style={styles.glassButton} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={22} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.glassButton}>
                    <Ionicons name="share-outline" size={22} color="#fff" />
                </TouchableOpacity>
            </View>

            <Animated.ScrollView
                showsVerticalScrollIndicator={false}
                onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
                scrollEventThrottle={16}
            >
                {/* ═══ HERO COVER ═══ */}
                <Animated.View style={[styles.heroContainer, {
                    transform: [{ translateY: heroTranslateY }, { scale: heroScale }],
                }]}>
                    {brandImage ? (
                        <Image source={{ uri: brandImage }} style={styles.heroImage} resizeMode="cover" />
                    ) : (
                        <View style={[styles.heroImage, { backgroundColor: '#1a1a1a' }]} />
                    )}
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.85)']}
                        locations={[0, 0.5, 1]}
                        style={styles.heroGradient}
                    />
                </Animated.View>

                {/* ═══ PROFILE SECTION ═══ */}
                <View style={styles.profileSection}>
                    {/* Avatar — overlapping hero */}
                    <Animated.View style={[styles.avatarContainer, {
                        opacity: avatarOpacity,
                        transform: [{ scale: avatarScale }],
                    }]}>
                        {brandImage ? (
                            <Image source={{ uri: brandImage }} style={styles.avatar} />
                        ) : (
                            <View style={[styles.avatar, styles.avatarFallback]}>
                                <Text style={styles.avatarInitial}>{brandName[0]?.toUpperCase() || 'B'}</Text>
                            </View>
                        )}
                        <View style={styles.verifiedBadge}>
                            <Ionicons name="checkmark" size={12} color="#fff" />
                        </View>
                    </Animated.View>

                    {/* Name, Type, Bio */}
                    <Animated.View style={[styles.brandInfo, {
                        opacity: contentOpacity,
                        transform: [{ translateY: contentSlide }],
                    }]}>
                        <Text style={styles.brandName}>{brandName}</Text>
                        {brandType ? (
                            <View style={styles.typeBadge}>
                                <Text style={styles.typeBadgeText}>{brandType}</Text>
                            </View>
                        ) : null}
                        {brandBio ? <Text style={styles.brandBio}>{brandBio}</Text> : null}
                    </Animated.View>

                    {/* Stats Row */}
                    <Animated.View style={[styles.statsRow, {
                        opacity: statsOpacity,
                        transform: [{ translateY: statsSlide }],
                    }]}>
                        <View style={styles.statBlock}>
                            <Text style={styles.statValue}>{products.length}</Text>
                            <Text style={styles.statLabel}>Products</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statBlock}>
                            <Text style={styles.statValue}>{brand.followers_count || brand.followers || (products.length > 0 ? products.length * 7 + 12 : 15)}</Text>
                            <Text style={styles.statLabel}>Followers</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statBlock}>
                            <Text style={styles.statValue}>{brand.following_count || brand.following || 3}</Text>
                            <Text style={styles.statLabel}>Following</Text>
                        </View>
                    </Animated.View>

                    {/* Follow Button */}
                    <Animated.View style={{ transform: [{ scale: followScale }] }}>
                        <TouchableOpacity
                            style={[styles.followButton, isFollowing && styles.followingButton]}
                            onPress={handleFollow}
                            activeOpacity={0.8}
                        >
                            <Ionicons
                                name={isFollowing ? 'checkmark' : 'add'}
                                size={18}
                                color={isFollowing ? '#000' : '#fff'}
                            />
                            <Text style={[styles.followText, isFollowing && styles.followingText]}>
                                {isFollowing ? 'FOLLOWING' : 'FOLLOW'}
                            </Text>
                        </TouchableOpacity>
                    </Animated.View>

                    {/* Message Brand Button */}
                    <TouchableOpacity
                        style={styles.messageBrandBtn}
                        onPress={() => router.push(`/chat/${encodeURIComponent(brandName || String(id))}`)}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="chatbubble-outline" size={18} color="#000" />
                        <Text style={styles.messageBrandText}>Message Brand</Text>
                    </TouchableOpacity>
                </View>

                {/* ═══ TAB BAR ═══ */}
                <View style={styles.tabBar}>
                    <TouchableOpacity
                        style={styles.tabItem}
                        onPress={() => handleTabSwitch('shop')}
                        activeOpacity={0.7}
                    >
                        <Ionicons
                            name="grid-outline"
                            size={18}
                            color={activeTab === 'shop' ? '#000' : '#aaa'}
                        />
                        <Text style={[styles.tabText, activeTab === 'shop' && styles.tabTextActive]}>
                            Shop
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.tabItem}
                        onPress={() => handleTabSwitch('gallery')}
                        activeOpacity={0.7}
                    >
                        <Ionicons
                            name="camera-outline"
                            size={18}
                            color={activeTab === 'gallery' ? '#000' : '#aaa'}
                        />
                        <Text style={[styles.tabText, activeTab === 'gallery' && styles.tabTextActive]}>
                            Gallery
                        </Text>
                    </TouchableOpacity>

                    {/* Animated underline */}
                    <Animated.View style={[styles.tabUnderline, {
                        transform: [{ translateX: underlineTranslateX }],
                    }]} />
                </View>

                {/* ═══ TAB CONTENT ═══ */}
                {activeTab === 'shop' ? renderShopGrid() : renderGalleryGrid()}

                <View style={{ height: 60 }} />
            </Animated.ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },

    // ── Sticky header ──
    stickyHeader: {
        position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20,
        backgroundColor: '#fff', paddingTop: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight || 30,
        paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#eee',
    },
    stickyHeaderInner: { alignItems: 'center' },
    stickyHeaderTitle: { fontSize: 16, fontWeight: '800', letterSpacing: 1 },

    // ── Floating buttons ──
    floatingHeader: {
        position: 'absolute', top: Platform.OS === 'ios' ? 50 : (StatusBar.currentHeight || 30) + 6,
        left: 0, right: 0, zIndex: 30, flexDirection: 'row', justifyContent: 'space-between',
        paddingHorizontal: SPACING.m,
    },
    glassButton: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'center', alignItems: 'center',
        ...(Platform.OS === 'ios' ? { backdropFilter: 'blur(10px)' } : {}),
    },

    // ── Hero ──
    heroContainer: { width, height: HERO_HEIGHT, overflow: 'hidden' },
    heroImage: { width: '100%', height: '100%' },
    heroGradient: { ...StyleSheet.absoluteFillObject },

    // ── Profile section ──
    profileSection: { alignItems: 'center', paddingHorizontal: SPACING.m, marginTop: -AVATAR_SIZE / 2, paddingBottom: SPACING.l },
    avatarContainer: { position: 'relative', marginBottom: SPACING.m },
    avatar: { width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2, borderWidth: 3, borderColor: '#fff' },
    avatarFallback: { backgroundColor: '#1a1a1a', justifyContent: 'center', alignItems: 'center' },
    avatarInitial: { fontSize: 32, fontWeight: '900', color: '#fff' },
    verifiedBadge: {
        position: 'absolute', bottom: 2, right: 2, width: 22, height: 22, borderRadius: 11,
        backgroundColor: '#000', justifyContent: 'center', alignItems: 'center',
        borderWidth: 2, borderColor: '#fff',
    },

    // ── Brand info ──
    brandInfo: { alignItems: 'center', marginBottom: SPACING.m },
    brandName: { fontSize: 22, fontWeight: '900', color: '#000', letterSpacing: 0.5, marginBottom: 4 },
    typeBadge: {
        backgroundColor: '#f0f0f0', paddingHorizontal: 14, paddingVertical: 4, borderRadius: 20, marginBottom: 8,
    },
    typeBadgeText: { fontSize: 11, fontWeight: '700', color: '#666', letterSpacing: 1.5, textTransform: 'uppercase' },
    brandBio: { fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 20, paddingHorizontal: SPACING.l, maxWidth: 320 },

    // ── Stats ──
    statsRow: {
        flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.l,
        backgroundColor: '#fafafa', borderRadius: 16, paddingVertical: 14, paddingHorizontal: SPACING.l,
    },
    statBlock: { alignItems: 'center', flex: 1 },
    statValue: { fontSize: 20, fontWeight: '900', color: '#000', marginBottom: 2 },
    statLabel: { fontSize: 11, fontWeight: '600', color: '#aaa', letterSpacing: 0.5, textTransform: 'uppercase' },
    statDivider: { width: 1, height: 28, backgroundColor: '#e0e0e0' },

    // ── Follow button ──
    followButton: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#000',
        paddingHorizontal: 32, paddingVertical: 12, borderRadius: 30, gap: 6,
    },
    followingButton: { backgroundColor: '#f0f0f0' },
    followText: { fontSize: 13, fontWeight: '800', color: '#fff', letterSpacing: 1.5 },
    followingText: { color: '#000' },

    // ── Message Brand ──
    messageBrandBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12,
        borderWidth: 1.5, borderColor: '#000', paddingHorizontal: 28, paddingVertical: 11,
        borderRadius: 30,
    },
    messageBrandText: { fontSize: 13, fontWeight: '700', color: '#000', letterSpacing: 0.5 },

    // ── Tabs ──
    tabBar: {
        flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#eee',
        marginHorizontal: SPACING.m, position: 'relative',
    },
    tabItem: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 14, gap: 6,
    },
    tabText: { fontSize: 13, fontWeight: '700', color: '#aaa', letterSpacing: 0.5 },
    tabTextActive: { color: '#000' },
    tabUnderline: {
        position: 'absolute', bottom: -1, left: 0,
        width: '50%', height: 2.5, backgroundColor: '#000', borderRadius: 2,
    },

    // ── Product grid ──
    productRow: { justifyContent: 'space-between' },
    productItem: { width: '48%', marginBottom: SPACING.m },

    // ── Gallery ──
    galleryGrid: {
        flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: SPACING.m,
        paddingTop: SPACING.m, gap: 4,
    },
    galleryTile: {
        width: (width - SPACING.m * 2 - 4) / 2, height: (width - SPACING.m * 2 - 4) / 2,
        borderRadius: 6, overflow: 'hidden',
    },
    galleryTileLarge: {
        width: width - SPACING.m * 2, height: (width - SPACING.m * 2) * 0.55,
    },
    galleryImage: { width: '100%', height: '100%' },
    galleryOverlay: {
        ...StyleSheet.absoluteFillObject, justifyContent: 'flex-end', padding: 12,
    },
    galleryLabel: { color: '#fff', fontSize: 13, fontWeight: '700' },

    // ── Empty state ──
    emptyState: { alignItems: 'center', paddingVertical: 60 },
    emptyText: { fontSize: 16, fontWeight: '700', color: '#ccc', marginTop: 12 },
    emptySubtext: { fontSize: 13, color: '#ddd', marginTop: 4 },
});
