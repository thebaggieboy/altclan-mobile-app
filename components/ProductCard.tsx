import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, SPACING } from '../constants/theme';
import { getProductPrice } from '../utils/price';

interface ProductCardProps {
    product: {
        id: number | string;
        name?: string;
        merchandise_name?: string;
        price?: number;
        total_amount?: number;
        images?: string[] | any;
        brand_name?: string;
        brand?: string;
        tag?: string;
    };
    onPress: () => void;
    onAddToCart?: () => void;
    onToggleFavorite?: () => void;
    isFavorite?: boolean;
}

export default function ProductCard({
    product,
    onPress,
    onAddToCart,
    onToggleFavorite,
    isFavorite = false,
}: ProductCardProps) {
    const getImageUrl = (images: any, product?: any) => {
        // Priority 1: display_image (primary API field)
        if (product?.display_image) {
            return product.display_image.replace('http://', 'https://');
        }

        // Priority 2: images array
        if (images) {
            let url = '';
            if (Array.isArray(images) && images.length > 0) {
                url = typeof images[0] === 'string' ? images[0] : (images[0]?.image_url || images[0]?.image || images[0]?.url || '');
            } else if (typeof images === 'string') {
                url = images;
            } else if (typeof images === 'object' && images !== null) {
                url = images.image_url || images.image || images.url || '';
            }
            if (url) return url.replace('http://', 'https://');
        }

        // Priority 3: other root-level fields
        if (product) {
            const fallback = product.image || product.image_url || product.thumbnail || '';
            if (fallback) return fallback.replace('http://', 'https://');
        }

        return '';
    };

    const merchandiseName = product.merchandise_name || product.name || 'Merchandise';
    const brandName = product.brand_name || product.brand || '';

    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
            <View style={styles.imageContainer}>
                {getImageUrl(product.images, product) ? (
                    <Image
                        source={{ uri: getImageUrl(product.images, product) }}
                        style={styles.image}
                        resizeMode="cover"
                    />
                ) : (
                    <View style={[styles.image, { backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center' }]}>
                        <Ionicons name="image-outline" size={36} color="#ccc" />
                    </View>
                )}
                {/* Tag Overlay (e.g., "Followers get 20% off") */}
                {product.tag && (
                    <View style={styles.tagContainer}>
                        <Text style={styles.tagText}>{product.tag}</Text>
                    </View>
                )}
                {/* Heart Icon Overlay */}
                <TouchableOpacity style={styles.heartButton} onPress={onToggleFavorite}>
                    <Ionicons
                        name={isFavorite ? 'heart' : 'heart-outline'}
                        size={20}
                        color={COLORS.text}
                    />
                </TouchableOpacity>
            </View>

            <View style={styles.details}>
                {/* Brand Name - Only show if it exists */}
                {brandName ? (
                    <Text style={styles.brandName}>{brandName}</Text>
                ) : null}

                {/* Merchandise Name */}
                <Text style={styles.name} numberOfLines={1}>
                    {merchandiseName}
                </Text>

                {/* Price & Add to Cart Row */}
                <View style={styles.priceRow}>
                    <Text style={styles.price}>₦ {getProductPrice(product).toLocaleString()}</Text>
                    {onAddToCart && (
                        <TouchableOpacity style={styles.addToCartButton} onPress={onAddToCart}>
                            <Text style={styles.addToCartText}>Add to cart</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Color Swatches (Placeholder) */}
                <View style={styles.colorRow}>
                    <View style={[styles.colorDot, { backgroundColor: '#8B4513' }]} />
                    <View style={[styles.colorDot, { backgroundColor: '#000000' }]} />
                    <View style={[styles.colorDot, { backgroundColor: '#D2B48C' }]} />
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        width: '100%',
        marginBottom: SPACING.l,
        backgroundColor: 'transparent',
    },
    imageContainer: {
        width: '100%',
        aspectRatio: 1, // Square for cleaner grid
        borderRadius: 8,
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    tagContainer: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 2,
    },
    tagText: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.text,
        textTransform: 'uppercase',
    },
    heartButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        width: 30,
        height: 30,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    details: {
        paddingHorizontal: 4,
    },
    brandName: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.textLight,
        marginBottom: 2,
    },
    name: {
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.text,
        marginBottom: 4,
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 2,
    },
    price: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.text,
    },
    addToCartButton: {
        backgroundColor: '#F5F5F5',
        padding: 6,
        borderRadius: 15,
    },
    addToCartText: {
        color: COLORS.text,
        fontSize: 10, // Not used if icon-only, but kept for compatibility
        fontWeight: '600',
    },
    colorRow: {
        flexDirection: 'row',
        gap: 4,
        marginTop: 6,
    },
    colorDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: 'transparent', // '#E0E0E0'
    }
});
