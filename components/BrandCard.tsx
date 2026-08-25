import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

interface BrandCardProps {
    brand: {
        id: number | string;
        name?: string;
        brand_name?: string;
        username?: string;
        email?: string;
        logo?: string;
        image?: string;
        avatar?: string;
        brand_logo?: string;
        profile?: {
            avatar?: string;
            logo?: string;
            brand_logo?: string;
        };
    };
    itemCount?: number;
    onPress: () => void;
}

export default function BrandCard({ brand, itemCount = 0, onPress }: BrandCardProps) {
    const [imageError, setImageError] = useState(false);

    const getLogoUrl = (): string | null => {
        if (!brand) return null;
        const candidate =
            brand.logo ||
            brand.brand_logo ||
            brand.avatar ||
            brand.image ||
            brand.profile?.logo ||
            brand.profile?.avatar ||
            brand.profile?.brand_logo ||
            '';
        if (!candidate || typeof candidate !== 'string') return null;
        return candidate.replace('http://', 'https://');
    };

    const displayName = brand?.brand_name || brand?.name || brand?.username || brand?.email || 'Brand';
    const logoUrl = getLogoUrl();

    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
            <View style={styles.avatarContainer}>
                {logoUrl && !imageError ? (
                    <Image
                        source={{ uri: logoUrl }}
                        style={styles.avatar}
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <View style={styles.avatarPlaceholder}>
                        <Text style={styles.avatarText}>
                            {displayName[0].toUpperCase()}
                        </Text>
                    </View>
                )}
            </View>
            <Text style={styles.name} numberOfLines={1}>
                {displayName}
            </Text>
            {itemCount > 0 ? (
                <Text style={styles.itemCount}>{itemCount} items</Text>
            ) : (
                <Text style={styles.itemCount}>Brand</Text>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        width: '48%',
        alignItems: 'center',
        marginBottom: SPACING.l,
        padding: SPACING.m,
        backgroundColor: COLORS.background,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    avatarContainer: {
        marginBottom: SPACING.s,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#f5f5f5',
    },
    avatarPlaceholder: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: FONT_SIZES.xl,
        color: COLORS.textInverse,
        fontWeight: 'bold',
    },
    name: {
        fontSize: FONT_SIZES.m,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 4,
        textAlign: 'center',
    },
    itemCount: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.textLight,
    },
});
