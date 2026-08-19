import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

interface BrandCardProps {
    brand: {
        id: number;
        username?: string;
        email?: string;
        profile?: {
            avatar?: string;
        };
    };
    itemCount?: number;
    onPress: () => void;
}

export default function BrandCard({ brand, itemCount = 0, onPress }: BrandCardProps) {
    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
            <View style={styles.avatarContainer}>
                {brand.profile?.avatar ? (
                    <Image source={{ uri: brand.profile.avatar }} style={styles.avatar} />
                ) : (
                    <View style={styles.avatarPlaceholder}>
                        <Text style={styles.avatarText}>
                            {(brand.username || brand.email || 'B')[0].toUpperCase()}
                        </Text>
                    </View>
                )}
            </View>
            <Text style={styles.name} numberOfLines={1}>
                {brand.username || brand.email}
            </Text>
            <Text style={styles.itemCount}>{itemCount} items</Text>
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
    },
    avatarContainer: {
        marginBottom: SPACING.s,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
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
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 4,
        textAlign: 'center',
    },
    itemCount: {
        fontSize: FONT_SIZES.xs,
        color: COLORS.textLight,
    },
});
