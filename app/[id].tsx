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
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import ProductCard from '../components/ProductCard';
import { SPACING } from '../constants/theme';
import { useCart } from '../context/CartContext';
import { fetchProductById, fetchProducts } from '../services/products';

const { width, height } = Dimensions.get('window');
const IMAGE_HEIGHT = height * 0.55;

export default function ProductDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { addToCart } = useCart();

    const [product, setProduct] = useState<any>(null);
    const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedSize, setSelectedSize] = useState<string | null>(null);
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [addedToCart, setAddedToCart] = useState(false);

    // ── Animation values ──
    const scrollY = useRef(new Animated.Value(0)).current;
    const contentOpacity = useRef(new Animated.Value(0)).current;
    const contentSlide = useRef(new Animated.Value(50)).current;
    const bottomBarSlide = useRef(new Animated.Value(100)).current;
    const heartScale = useRef(new Animated.Value(1)).current;
    const cartBtnScale = useRef(new Animated.Value(1)).current;
    const sizeAnimations = useRef<{ [key: string]: Animated.Value }>({}).current;
    const relatedCardAnims = useRef<Animated.Value[]>([]).current;

    useEffect(() => {
        if (id) loadProductData(id as string);
    }, [id]);

    const loadProductData = async (productId: string) => {
        try {
            setLoading(true);
            const data = await fetchProductById(productId);
            setProduct(data);

            if (data.available_sizes?.length > 0) {
                setSelectedSize(data.available_sizes[0]);
                data.available_sizes.forEach((s: string) => {
                    if (!sizeAnimations[s]) sizeAnimations[s] = new Animated.Value(s === data.available_sizes[0] ? 1 : 0);
                });
            }

            if (data.brand_name) {
                const allProducts = await fetchProducts();
                const related = allProducts
                    .filter((p: any) => p.brand_name === data.brand_name && p.id !== data.id)
                    .slice(0, 6);
                setRelatedProducts(related);
                related.forEach((_: any, i: number) => {
                    if (!relatedCardAnims[i]) relatedCardAnims[i] = new Animated.Value(0);
                });
            }
        } catch (error) {
            console.error('Failed to load product', error);
        } finally {
            setLoading(false);
            setTimeout(runEntranceAnimation, 150);
        }
    };

    const runEntranceAnimation = () => {
        Animated.parallel([
            // Content slides up
            Animated.spring(contentSlide, { toValue: 0, tension: 45, friction: 10, useNativeDriver: true }),
            Animated.timing(contentOpacity, { toValue: 1, duration: 450, useNativeDriver: true }),
            // Bottom bar slides up
            Animated.spring(bottomBarSlide, { toValue: 0, tension: 50, friction: 12, useNativeDriver: true, delay: 200 }),
        ]).start(() => {
            // Stagger related cards
            const stagger = relatedCardAnims.map((anim) =>
                Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: true })
            );
            Animated.stagger(100, stagger).start();
        });
    };

    const handleSizeSelect = (size: string) => {
        // Animate previous selection out, new one in
        if (selectedSize && sizeAnimations[selectedSize]) {
            Animated.timing(sizeAnimations[selectedSize], { toValue: 0, duration: 200, useNativeDriver: true }).start();
        }
        setSelectedSize(size);
        if (!sizeAnimations[size]) sizeAnimations[size] = new Animated.Value(0);
        Animated.spring(sizeAnimations[size], { toValue: 1, tension: 100, friction: 8, useNativeDriver: true }).start();
    };

    const handleWishlist = () => {
        Animated.sequence([
            Animated.spring(heartScale, { toValue: 1.4, tension: 200, friction: 5, useNativeDriver: true }),
            Animated.spring(heartScale, { toValue: 1, tension: 100, friction: 8, useNativeDriver: true }),
        ]).start();
        setIsWishlisted(!isWishlisted);
    };

    const handleAddToCart = () => {
        if (!product) return;
        // Button press animation
        Animated.sequence([
            Animated.spring(cartBtnScale, { toValue: 0.92, tension: 200, friction: 10, useNativeDriver: true }),
            Animated.spring(cartBtnScale, { toValue: 1, tension: 80, friction: 6, useNativeDriver: true }),
        ]).start();

        addToCart({
            id: product.id,
            name: product.merchandise_name || product.name,
            price: product.price,
            quantity: 1,
            image: product.display_image || product.images?.[0],
            size: selectedSize,
            brand: product.brand_name,
        });

        setAddedToCart(true);
        setTimeout(() => setAddedToCart(false), 2000);
    };

    const getImageUrl = (url: string): string => {
        if (!url) return '';
        return url.replace('http://', 'https://');
    };

    // ── Scroll-driven interpolations ──
    const imageScale = scrollY.interpolate({
        inputRange: [-200, 0], outputRange: [1.5, 1], extrapolate: 'clamp',
    });
    const imageTranslateY = scrollY.interpolate({
        inputRange: [-100, 0, IMAGE_HEIGHT], outputRange: [-50, 0, IMAGE_HEIGHT * 0.35], extrapolate: 'clamp',
    });
    const headerBgOpacity = scrollY.interpolate({
        inputRange: [IMAGE_HEIGHT - 140, IMAGE_HEIGHT - 80], outputRange: [0, 1], extrapolate: 'clamp',
    });
    const headerTitleOpacity = scrollY.interpolate({
        inputRange: [IMAGE_HEIGHT - 100, IMAGE_HEIGHT - 50], outputRange: [0, 1], extrapolate: 'clamp',
    });

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#000" />
            </View>
        );
    }

    if (!product) {
        return (
            <View style={styles.center}>
                <Ionicons name="bag-outline" size={48} color="#ccc" />
                <Text style={{ marginTop: 12, fontSize: 16, color: '#999' }}>Product not found</Text>
            </View>
        );
    }

    const productName = product.merchandise_name || product.name || '';
    const brandName = product.brand_name || product.brand || '';
    const description = product.merchandise_description || product.description || '';
    const labels = product.labels || product.merchandise_type || '';

    // Build image array
    const images = [product.display_image, ...(product.images || [])]
        .filter(Boolean)
        .map(img => typeof img === 'string' ? img : img.image_url)
        .filter(Boolean);

    // Pagination dot width interpolation
    const dotWidths = images.map((_, i) =>
        i === activeImageIndex ? 22 : 8
    );

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />
            <StatusBar barStyle="light-content" />

            {/* ── Scroll-reactive header ── */}
            <Animated.View style={[styles.stickyHeader, { opacity: headerBgOpacity }]}>
                <Animated.Text style={[styles.stickyTitle, { opacity: headerTitleOpacity }]} numberOfLines={1}>
                    {productName}
                </Animated.Text>
            </Animated.View>

            {/* ── Floating buttons ── */}
            <View style={styles.floatingHeader}>
                <TouchableOpacity style={styles.glassButton} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={22} color="#fff" />
                </TouchableOpacity>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity style={styles.glassButton} onPress={handleWishlist}>
                        <Animated.View style={{ transform: [{ scale: heartScale }] }}>
                            <Ionicons
                                name={isWishlisted ? 'heart' : 'heart-outline'}
                                size={22}
                                color={isWishlisted ? '#ff4757' : '#fff'}
                            />
                        </Animated.View>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.glassButton}>
                        <Ionicons name="share-outline" size={22} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>

            <Animated.ScrollView
                showsVerticalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
                contentContainerStyle={{ paddingBottom: 120 }}
            >
                {/* ══════ IMAGE CAROUSEL ══════ */}
                <Animated.View style={[styles.imageContainer, {
                    transform: [{ translateY: imageTranslateY }, { scale: imageScale }],
                }]}>
                    {images.length > 0 ? (
                        <FlatList
                            data={images}
                            horizontal
                            pagingEnabled
                            showsHorizontalScrollIndicator={false}
                            onMomentumScrollEnd={(ev) => {
                                const idx = Math.round(ev.nativeEvent.contentOffset.x / width);
                                setActiveImageIndex(idx);
                            }}
                            renderItem={({ item }) => (
                                <Image
                                    source={{ uri: getImageUrl(item) }}
                                    style={{ width, height: IMAGE_HEIGHT }}
                                    resizeMode="cover"
                                />
                            )}
                            keyExtractor={(_, i) => i.toString()}
                        />
                    ) : (
                        <View style={[{ width, height: IMAGE_HEIGHT, backgroundColor: '#f0f0f0' }, styles.center]}>
                            <Ionicons name="image-outline" size={60} color="#ddd" />
                        </View>
                    )}

                    {/* Gradient at bottom of image */}
                    <LinearGradient
                        colors={['transparent', 'rgba(255,255,255,0.9)', '#fff']}
                        style={styles.imageBottomGradient}
                    />

                    {/* Pagination dots */}
                    {images.length > 1 && (
                        <View style={styles.pagination}>
                            {images.map((_, i) => (
                                <View
                                    key={i}
                                    style={[styles.dot, {
                                        width: dotWidths[i],
                                        backgroundColor: i === activeImageIndex ? '#000' : '#ccc',
                                    }]}
                                />
                            ))}
                        </View>
                    )}

                    {/* Label badge */}
                    {labels && labels !== 'None' && (
                        <View style={styles.labelBadge}>
                            <Text style={styles.labelBadgeText}>{labels}</Text>
                        </View>
                    )}
                </Animated.View>

                {/* ══════ CONTENT ══════ */}
                <Animated.View style={[styles.content, {
                    opacity: contentOpacity,
                    transform: [{ translateY: contentSlide }],
                }]}>
                    {/* Brand pill */}
                    {brandName ? (
                        <TouchableOpacity
                            style={styles.brandPill}
                            onPress={() => {
                                // Navigate to brand page if we can find the brand id
                                if (product.user) router.push(`/brands/${product.user}`);
                            }}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="storefront-outline" size={14} color="#666" />
                            <Text style={styles.brandPillText}>{brandName}</Text>
                            <Ionicons name="chevron-forward" size={14} color="#aaa" />
                        </TouchableOpacity>
                    ) : null}

                    {/* Product name + price */}
                    <Text style={styles.productName}>{productName}</Text>
                    <View style={styles.priceRow}>
                        <Text style={styles.price}>₦{Number(product.price).toLocaleString()}</Text>
                        {product.original_price && product.original_price > product.price && (
                            <Text style={styles.originalPrice}>
                                ₦{Number(product.original_price).toLocaleString()}
                            </Text>
                        )}
                    </View>

                    {/* Divider */}
                    <View style={styles.divider} />

                    {/* Size selector */}
                    {product.available_sizes?.length > 0 && (
                        <View style={styles.sizeSection}>
                            <View style={styles.sectionHeader}>
                                <Text style={styles.sectionTitle}>Select Size</Text>
                                <TouchableOpacity>
                                    <Text style={styles.sizeGuideLink}>Size Guide</Text>
                                </TouchableOpacity>
                            </View>
                            <View style={styles.sizeRow}>
                                {product.available_sizes.map((size: string) => {
                                    const isSelected = selectedSize === size;
                                    const anim = sizeAnimations[size] || new Animated.Value(0);
                                    const bgColor = anim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: ['#fff', '#000'],
                                    });
                                    const textColor = anim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: ['#000', '#fff'],
                                    });
                                    const borderColor = anim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: ['#e0e0e0', '#000'],
                                    });
                                    const scale = anim.interpolate({
                                        inputRange: [0, 0.5, 1],
                                        outputRange: [1, 1.08, 1],
                                    });
                                    return (
                                        <TouchableOpacity key={size} onPress={() => handleSizeSelect(size)} activeOpacity={0.75}>
                                            <Animated.View style={[styles.sizeButton, {
                                                backgroundColor: bgColor,
                                                borderColor: borderColor,
                                                transform: [{ scale }],
                                            }]}>
                                                <Animated.Text style={[styles.sizeText, { color: textColor }]}>
                                                    {size}
                                                </Animated.Text>
                                            </Animated.View>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>
                    )}

                    {/* Description */}
                    {description ? (
                        <View style={styles.descSection}>
                            <Text style={styles.sectionTitle}>Description</Text>
                            <Text style={styles.description}>{description}</Text>
                        </View>
                    ) : null}

                    {/* Product details pills */}
                    <View style={styles.detailPills}>
                        {product.merchandise_type && (
                            <View style={styles.detailPill}>
                                <Text style={styles.detailPillText}>{product.merchandise_type}</Text>
                            </View>
                        )}
                        {product.category && (
                            <View style={styles.detailPill}>
                                <Text style={styles.detailPillText}>{product.category}</Text>
                            </View>
                        )}
                        <View style={styles.detailPill}>
                            <Ionicons name="shield-checkmark-outline" size={12} color="#666" />
                            <Text style={styles.detailPillText}>Authentic</Text>
                        </View>
                        <View style={styles.detailPill}>
                            <Ionicons name="cube-outline" size={12} color="#666" />
                            <Text style={styles.detailPillText}>Free Shipping</Text>
                        </View>
                    </View>

                    {/* Divider */}
                    <View style={styles.divider} />

                    {/* Related products */}
                    {relatedProducts.length > 0 && (
                        <View style={styles.relatedSection}>
                            <Text style={styles.sectionTitle}>More from {brandName}</Text>
                            <FlatList
                                data={relatedProducts}
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={{ gap: SPACING.m, paddingVertical: SPACING.s }}
                                renderItem={({ item, index }) => {
                                    const anim = relatedCardAnims[index] || new Animated.Value(1);
                                    return (
                                        <Animated.View style={{
                                            width: 155,
                                            opacity: anim,
                                            transform: [{
                                                translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }),
                                            }],
                                        }}>
                                            <ProductCard product={item} onPress={() => router.push(`/${item.id}`)} />
                                        </Animated.View>
                                    );
                                }}
                                keyExtractor={(item) => `related-${item.id}`}
                            />
                        </View>
                    )}
                </Animated.View>
            </Animated.ScrollView>

            {/* ══════ BOTTOM ACTION BAR ══════ */}
            <Animated.View style={[styles.bottomBar, {
                transform: [{ translateY: bottomBarSlide }],
            }]}>
                <View style={styles.bottomBarInner}>
                    {/* Wishlist mini button */}
                    <TouchableOpacity style={styles.bottomWishlistBtn} onPress={handleWishlist}>
                        <Animated.View style={{ transform: [{ scale: heartScale }] }}>
                            <Ionicons
                                name={isWishlisted ? 'heart' : 'heart-outline'}
                                size={24}
                                color={isWishlisted ? '#ff4757' : '#000'}
                            />
                        </Animated.View>
                    </TouchableOpacity>

                    {/* Add to cart button */}
                    <Animated.View style={{ flex: 1, transform: [{ scale: cartBtnScale }] }}>
                        <TouchableOpacity
                            style={[styles.addToCartBtn, addedToCart && styles.addedToCartBtn]}
                            onPress={handleAddToCart}
                            activeOpacity={0.85}
                        >
                            <Ionicons
                                name={addedToCart ? 'checkmark-circle' : 'bag-outline'}
                                size={20}
                                color="#fff"
                            />
                            <Text style={styles.addToCartText}>
                                {addedToCart ? 'ADDED TO BAG' : 'ADD TO BAG'}
                            </Text>
                            {!addedToCart && (
                                <Text style={styles.addToCartPrice}>
                                    ₦{Number(product.price).toLocaleString()}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </Animated.View>
                </View>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

    // ── Header ──
    stickyHeader: {
        position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20,
        backgroundColor: '#fff', paddingTop: Platform.OS === 'ios' ? 50 : (StatusBar.currentHeight || 30),
        paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#eee',
        alignItems: 'center',
    },
    stickyTitle: { fontSize: 15, fontWeight: '800', letterSpacing: 0.5 },

    floatingHeader: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 50 : (StatusBar.currentHeight || 30) + 6,
        left: 0, right: 0, zIndex: 30,
        flexDirection: 'row', justifyContent: 'space-between',
        paddingHorizontal: SPACING.m,
    },
    glassButton: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center',
    },

    // ── Image carousel ──
    imageContainer: { width, height: IMAGE_HEIGHT, overflow: 'hidden', backgroundColor: '#f8f8f8' },
    imageBottomGradient: {
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 60,
    },
    pagination: {
        position: 'absolute', bottom: 70, left: 0, right: 0,
        flexDirection: 'row', justifyContent: 'center', gap: 6,
    },
    dot: { height: 6, borderRadius: 3 },
    labelBadge: {
        position: 'absolute', top: Platform.OS === 'ios' ? 100 : 80, right: SPACING.m,
        backgroundColor: '#000', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 4,
    },
    labelBadgeText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },

    // ── Content ──
    content: { paddingHorizontal: SPACING.l, paddingTop: SPACING.s },

    brandPill: {
        flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
        backgroundColor: '#f5f5f5', paddingHorizontal: 14, paddingVertical: 8,
        borderRadius: 20, gap: 6, marginBottom: SPACING.m,
    },
    brandPillText: { fontSize: 12, fontWeight: '700', color: '#555', letterSpacing: 0.5, textTransform: 'uppercase' },

    productName: { fontSize: 24, fontWeight: '900', color: '#000', lineHeight: 30, marginBottom: 6 },
    priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginBottom: SPACING.m },
    price: { fontSize: 22, fontWeight: '800', color: '#000' },
    originalPrice: { fontSize: 15, color: '#aaa', textDecorationLine: 'line-through' },

    divider: { height: 1, backgroundColor: '#f0f0f0', marginVertical: SPACING.m },

    // ── Size selector ──
    sizeSection: { marginBottom: SPACING.s },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.s },
    sectionTitle: { fontSize: 15, fontWeight: '800', color: '#000', letterSpacing: 0.3 },
    sizeGuideLink: { fontSize: 12, fontWeight: '600', color: '#888', textDecorationLine: 'underline' },
    sizeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    sizeButton: {
        width: 52, height: 52, borderRadius: 26, borderWidth: 1.5,
        justifyContent: 'center', alignItems: 'center',
    },
    sizeText: { fontSize: 14, fontWeight: '700' },

    // ── Description ──
    descSection: { marginBottom: SPACING.m },
    description: { fontSize: 14, color: '#777', lineHeight: 22, marginTop: 6 },

    // ── Detail pills ──
    detailPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACING.s },
    detailPill: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: '#f7f7f7', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20,
    },
    detailPillText: { fontSize: 11, fontWeight: '600', color: '#666', letterSpacing: 0.3 },

    // ── Related products ──
    relatedSection: { marginTop: SPACING.s },

    // ── Bottom bar ──
    bottomBar: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee',
        paddingBottom: Platform.OS === 'ios' ? 30 : 16,
    },
    bottomBarInner: {
        flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.m,
        paddingTop: 12, gap: 12,
    },
    bottomWishlistBtn: {
        width: 52, height: 52, borderRadius: 26, borderWidth: 1.5, borderColor: '#e0e0e0',
        justifyContent: 'center', alignItems: 'center',
    },
    addToCartBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#000', height: 52, borderRadius: 26, gap: 8,
        paddingHorizontal: SPACING.l,
    },
    addedToCartBtn: { backgroundColor: '#2ecc71' },
    addToCartText: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 1 },
    addToCartPrice: { color: 'rgba(255,255,255,0.65)', fontSize: 13, fontWeight: '600' },
});
