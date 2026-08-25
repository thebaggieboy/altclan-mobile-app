import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Animated,
    Dimensions,
    FlatList,
    Image,
    Modal,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import ProductCard from '../components/ProductCard';
import { DetailSkeleton } from '../components/SkeletonLoader';
import { SPACING } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { fetchBrands } from '../services/brands';
import { createProductReview, fetchProductById, fetchProductReviews, fetchProducts } from '../services/products';
import { getProductPrice } from '../utils/price';

const { width, height } = Dimensions.get('window');
const IMAGE_HEIGHT = height * 0.55;

export default function ProductDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { addToCart } = useCart();

    const { user } = useAuth();
    const [product, setProduct] = useState<any>(null);
    const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedSize, setSelectedSize] = useState<string | null>(null);
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [addedToCart, setAddedToCart] = useState(false);
    const [quantity, setQuantity] = useState(1);

    const [brandLogo, setBrandLogo] = useState<string | null>(null);

    // ── Live Reviews state ──
    const [reviews, setReviews] = useState<any[]>([]);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [newRating, setNewRating] = useState(5);
    const [newReviewerName, setNewReviewerName] = useState('');
    const [newReviewComment, setNewReviewComment] = useState('');
    const [submittingReview, setSubmittingReview] = useState(false);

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

            // Check if product directly carries brand logo
            const directLogo = data?.brand_logo || data?.logo || data?.brand?.logo || data?.avatar || null;
            if (directLogo) {
                setBrandLogo(String(directLogo).replace('http://', 'https://'));
            }

            // Fetch all brands to match brand logo if not directly present
            try {
                const allBrands = await fetchBrands();
                const bMatch = (allBrands || []).find((b: any) =>
                    b.id === data?.user ||
                    (b.brand_name || b.username || '').toLowerCase() === (data?.brand_name || '').toLowerCase()
                );
                if (bMatch) {
                    const lUrl = bMatch.logo || bMatch.brand_logo || bMatch.avatar || bMatch.image || bMatch.profile?.logo || bMatch.profile?.avatar || null;
                    if (lUrl) setBrandLogo(String(lUrl).replace('http://', 'https://'));
                }
            } catch (err) {
                console.log('Error fetching brand logo', err);
            }

            // Fetch live API reviews
            const apiReviews = await fetchProductReviews(productId);
            setReviews(apiReviews || []);

            if (data?.available_sizes?.length > 0) {
                setSelectedSize(data.available_sizes[0]);
                data.available_sizes.forEach((s: string) => {
                    if (!sizeAnimations[s]) sizeAnimations[s] = new Animated.Value(s === data.available_sizes[0] ? 1 : 0);
                });
            }

            if (data?.brand_name) {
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
            Animated.spring(contentSlide, { toValue: 0, tension: 45, friction: 10, useNativeDriver: true }),
            Animated.timing(contentOpacity, { toValue: 1, duration: 450, useNativeDriver: true }),
            Animated.spring(bottomBarSlide, { toValue: 0, tension: 50, friction: 12, useNativeDriver: true, delay: 200 }),
        ]).start(() => {
            const stagger = relatedCardAnims.map((anim) =>
                Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: true })
            );
            Animated.stagger(100, stagger).start();
        });
    };

    const handleSizeSelect = (size: string) => {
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
        Animated.sequence([
            Animated.spring(cartBtnScale, { toValue: 0.92, tension: 200, friction: 10, useNativeDriver: true }),
            Animated.spring(cartBtnScale, { toValue: 1, tension: 80, friction: 6, useNativeDriver: true }),
        ]).start();

        addToCart({
            id: product.id,
            name: product.merchandise_name || product.name,
            price: getProductPrice(product),
            quantity: quantity,
            image: product.display_image || product.images?.[0],
            size: selectedSize,
            brand: product.brand_name,
        });

        setAddedToCart(true);
        setTimeout(() => setAddedToCart(false), 2500);
    };

    const handleAddReview = async () => {
        if (!newReviewComment.trim()) {
            Alert.alert('Missing Review', 'Please enter your review comment.');
            return;
        }

        try {
            setSubmittingReview(true);
            const reviewPayload = {
                merchandise_id: parseInt(String(product.id), 10),
                merchandise_name: product.merchandise_name || product.name || '',
                individual_rating: newRating,
                review: newReviewComment.trim(),
                email: newReviewerName.trim() || user?.email || 'customer@altclan.com',
            };

            const created = await createProductReview(reviewPayload);

            setReviews(prev => [created, ...prev]);
            setNewReviewComment('');
            setNewReviewerName('');
            setNewRating(5);
            setShowReviewModal(false);
            Alert.alert('Review Published!', 'Thank you! Your review has been submitted successfully.');
        } catch (err: any) {
            console.error('Failed to submit review', err);
            const msg = err?.response?.data?.individual_rating || err?.response?.data?.detail || err?.message || 'Failed to submit review';
            Alert.alert('Submission Error', Array.isArray(msg) ? msg.join('. ') : String(msg));
        } finally {
            setSubmittingReview(false);
        }
    };

    const getReviewRating = (r: any) => Number(r.individual_rating || r.rating || 5);

    const averageRating = reviews.length > 0
        ? (reviews.reduce((acc, r) => acc + getReviewRating(r), 0) / reviews.length).toFixed(1)
        : '0.0';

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
        return <DetailSkeleton />;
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
                                if (product.user) router.push(`/brands/${product.user}`);
                            }}
                            activeOpacity={0.7}
                        >
                            {brandLogo ? (
                                <Image source={{ uri: brandLogo }} style={styles.brandPillAvatar} resizeMode="contain" />
                            ) : (
                                <View style={styles.brandPillAvatarFallback}>
                                    <Text style={styles.brandPillInitial}>{(brandName || 'B')[0].toUpperCase()}</Text>
                                </View>
                            )}
                            <Text style={styles.brandPillText}>{brandName}</Text>
                            <Ionicons name="chevron-forward" size={14} color="#aaa" />
                        </TouchableOpacity>
                    ) : null}

                    {/* Product name + price */}
                    <Text style={styles.productName}>{productName}</Text>
                    <View style={styles.priceRow}>
                        <Text style={styles.price}>₦{getProductPrice(product).toLocaleString()}</Text>
                        {product.original_price && product.original_price > getProductPrice(product) && (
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

                    {/* Quantity selector */}
                    <View style={styles.quantitySection}>
                        <Text style={styles.sectionTitle}>Quantity</Text>
                        <View style={styles.quantityRow}>
                            <TouchableOpacity
                                style={[styles.qtyBtn, quantity <= 1 && styles.qtyBtnDisabled]}
                                onPress={() => setQuantity(Math.max(1, quantity - 1))}
                                disabled={quantity <= 1}
                            >
                                <Ionicons name="remove" size={18} color={quantity <= 1 ? '#ccc' : '#000'} />
                            </TouchableOpacity>
                            <Text style={styles.quantityValue}>{quantity}</Text>
                            <TouchableOpacity
                                style={styles.qtyBtn}
                                onPress={() => setQuantity(quantity + 1)}
                            >
                                <Ionicons name="add" size={18} color="#000" />
                            </TouchableOpacity>
                        </View>
                    </View>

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

                    {/* ══════ RATINGS & REVIEWS SECTION ══════ */}
                    <View style={styles.reviewsSection}>
                        <View style={styles.reviewsHeaderRow}>
                            <View>
                                <Text style={styles.sectionTitle}>Ratings & Reviews</Text>
                                <View style={styles.ratingSummaryRow}>
                                    <Text style={styles.ratingScoreText}>{averageRating}</Text>
                                    <View style={styles.starsRow}>
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Ionicons
                                                key={star}
                                                name={star <= Math.round(Number(averageRating)) ? 'star' : 'star-outline'}
                                                size={16}
                                                color="#E8A735"
                                            />
                                        ))}
                                    </View>
                                    <Text style={styles.ratingCountText}>({reviews.length} reviews)</Text>
                                </View>
                            </View>

                            <TouchableOpacity
                                style={styles.addReviewBtn}
                                onPress={() => setShowReviewModal(true)}
                                activeOpacity={0.85}
                            >
                                <Ionicons name="create-outline" size={14} color="#fff" style={{ marginRight: 4 }} />
                                <Text style={styles.addReviewBtnText}>Write Review</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Reviews List */}
                        {reviews.length > 0 ? (
                            <View style={styles.reviewsList}>
                                {reviews.map((rev: any, index: number) => {
                                    const ratingVal = getReviewRating(rev);
                                    const authorName = rev.email || rev.author || 'Verified Buyer';
                                    const commentText = rev.review || rev.comment || '';
                                    const reviewDate = rev.created_at
                                        ? new Date(rev.created_at).toLocaleDateString()
                                        : (rev.date || 'Just now');

                                    return (
                                        <View key={rev.id || index} style={styles.reviewCard}>
                                            <View style={styles.reviewCardHeader}>
                                                <Text style={styles.reviewerName}>{authorName}</Text>
                                                <Text style={styles.reviewDate}>{reviewDate}</Text>
                                            </View>
                                            <View style={styles.starsRowSmall}>
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <Ionicons
                                                        key={star}
                                                        name={star <= ratingVal ? 'star' : 'star-outline'}
                                                        size={13}
                                                        color="#FFB800"
                                                    />
                                                ))}
                                            </View>
                                            <Text style={styles.reviewComment}>{commentText}</Text>
                                        </View>
                                    );
                                })}
                            </View>
                        ) : (
                            <Text style={styles.noReviewsText}>No reviews yet. Be the first to review!</Text>
                        )}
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

            {/* ══════ WRITE REVIEW MODAL ══════ */}
            <Modal
                visible={showReviewModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowReviewModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Write a Review</Text>
                            <TouchableOpacity onPress={() => setShowReviewModal(false)} style={{ padding: 4 }}>
                                <Ionicons name="close" size={24} color="#000" />
                            </TouchableOpacity>
                        </View>

                        {/* Sleek Star Rating Picker */}
                        <Text style={styles.modalLabel}>Tap to Rate</Text>
                        <View style={styles.starPickerCard}>
                            <View style={styles.starPickerRow}>
                                {[1, 2, 3, 4, 5].map((star) => {
                                    const isSelected = star <= newRating;
                                    return (
                                        <TouchableOpacity
                                            key={star}
                                            onPress={() => setNewRating(star)}
                                            activeOpacity={0.7}
                                            style={styles.starTouchable}
                                        >
                                            <Ionicons
                                                name={isSelected ? 'star' : 'star-outline'}
                                                size={36}
                                                color={isSelected ? '#FFB800' : '#d0d0d0'}
                                            />
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                            <Text style={styles.ratingBadgeText}>
                                {newRating === 5 ? '5/5 — Excellent! 🔥' :
                                 newRating === 4 ? '4/5 — Very Good 😀' :
                                 newRating === 3 ? '3/5 — Good 🙂' :
                                 newRating === 2 ? '2/5 — Fair 😐' : '1/5 — Poor 🙁'}
                            </Text>
                        </View>

                        {/* Name Input */}
                        <Text style={styles.modalLabel}>Your Email or Name</Text>
                        <TextInput
                            style={styles.modalInput}
                            placeholder="e.g. alex@example.com"
                            placeholderTextColor="#999"
                            value={newReviewerName}
                            onChangeText={setNewReviewerName}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />

                        {/* Comment Input */}
                        <Text style={styles.modalLabel}>Your Review</Text>
                        <TextInput
                            style={[styles.modalInput, styles.modalTextArea]}
                            placeholder="Share your thoughts about this product..."
                            placeholderTextColor="#999"
                            value={newReviewComment}
                            onChangeText={setNewReviewComment}
                            multiline
                            numberOfLines={4}
                        />

                        {/* Submit Button */}
                        <TouchableOpacity
                            style={[styles.submitReviewBtn, submittingReview && styles.submitReviewBtnDisabled]}
                            onPress={handleAddReview}
                            disabled={submittingReview}
                            activeOpacity={0.85}
                        >
                            {submittingReview ? (
                                <ActivityIndicator color="#fff" size="small" />
                            ) : (
                                <Text style={styles.submitReviewBtnText}>SUBMIT REVIEW</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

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
                                    ₦{(getProductPrice(product) * quantity).toLocaleString()}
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
        backgroundColor: '#f5f5f5', paddingHorizontal: 12, paddingVertical: 6,
        borderRadius: 20, gap: 8, marginBottom: SPACING.m,
    },
    brandPillAvatar: {
        width: 22, height: 22, borderRadius: 11, backgroundColor: '#e8e8e8',
    },
    brandPillAvatarFallback: {
        width: 22, height: 22, borderRadius: 11, backgroundColor: '#000',
        justifyContent: 'center', alignItems: 'center',
    },
    brandPillInitial: {
        color: '#fff', fontSize: 11, fontWeight: '800',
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

    // ── Quantity Selector ──
    quantitySection: { marginVertical: SPACING.s },
    quantityRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 8 },
    qtyBtn: {
        width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: '#e0e0e0',
        justifyContent: 'center', alignItems: 'center', backgroundColor: '#fafafa',
    },
    qtyBtnDisabled: { opacity: 0.4, borderColor: '#eee' },
    quantityValue: { fontSize: 18, fontWeight: '800', color: '#000', minWidth: 24, textAlign: 'center' },

    // ── Ratings & Reviews ──
    reviewsSection: { marginVertical: SPACING.s },
    reviewsHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACING.m },
    ratingSummaryRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
    ratingScoreText: { fontSize: 20, fontWeight: '900', color: '#000' },
    starsRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    starsRowSmall: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 4 },
    ratingCountText: { fontSize: 12, color: '#888', fontWeight: '500' },
    addReviewBtn: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#000',
        paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    },
    addReviewBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
    reviewsList: { gap: 12 },
    reviewCard: {
        backgroundColor: '#fafafa', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#f0f0f0',
    },
    reviewCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
    reviewerName: { fontSize: 13, fontWeight: '700', color: '#000' },
    reviewDate: { fontSize: 11, color: '#aaa' },
    reviewComment: { fontSize: 13, color: '#555', lineHeight: 18, marginTop: 4 },
    noReviewsText: { fontSize: 13, color: '#999', fontStyle: 'italic', marginVertical: 8 },

    // ── Review Modal ──
    modalOverlay: {
        flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24,
        padding: SPACING.l, paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.m },
    modalTitle: { fontSize: 18, fontWeight: '800', color: '#000' },
    modalLabel: { fontSize: 13, fontWeight: '700', color: '#333', marginTop: 10, marginBottom: 6 },
    starPickerCard: {
        backgroundColor: '#fafafa', paddingVertical: 14, paddingHorizontal: 16,
        borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: '#f0f0f0',
        marginBottom: 4,
    },
    starPickerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4 },
    starTouchable: { padding: 4 },
    ratingBadgeText: { fontSize: 13, fontWeight: '700', color: '#000', marginTop: 6, letterSpacing: 0.3 },
    modalInput: {
        backgroundColor: '#f9f9f9', borderWidth: 1, borderColor: '#e0e0e0',
        borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: '#000',
    },
    modalTextArea: { height: 90, textAlignVertical: 'top' },
    submitReviewBtn: {
        backgroundColor: '#000', height: 50, borderRadius: 25,
        justifyContent: 'center', alignItems: 'center', marginTop: SPACING.l,
    },
    submitReviewBtnDisabled: { opacity: 0.6 },
    submitReviewBtnText: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 1 },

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
