import React, { useEffect, useRef } from 'react';
import { Animated, DimensionValue, StyleSheet, View, ViewStyle } from 'react-native';
import { COLORS, SPACING } from '../constants/theme';

interface SkeletonProps {
    width?: DimensionValue;
    height?: DimensionValue;
    borderRadius?: number;
    style?: ViewStyle;
}

export function Skeleton({ width = '100%', height = 20, borderRadius = 8, style }: SkeletonProps) {
    const opacity = useRef(new Animated.Value(0.3)).current;

    useEffect(() => {
        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, {
                    toValue: 0.8,
                    duration: 700,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0.3,
                    duration: 700,
                    useNativeDriver: true,
                }),
            ])
        );
        pulse.start();
        return () => pulse.stop();
    }, [opacity]);

    return (
        <Animated.View
            style={[
                styles.skeleton,
                { width, height, borderRadius, opacity },
                style,
            ]}
        />
    );
}

// ─── Preset Skeleton Components ───

export function ProductCardSkeleton({ style }: { style?: ViewStyle }) {
    return (
        <View style={[styles.card, style]}>
            <Skeleton height={200} borderRadius={12} style={{ marginBottom: 12 }} />
            <Skeleton width="40%" height={12} borderRadius={4} style={{ marginBottom: 6 }} />
            <Skeleton width="80%" height={16} borderRadius={4} style={{ marginBottom: 8 }} />
            <Skeleton width="30%" height={16} borderRadius={4} />
        </View>
    );
}

export function BrandCardSkeleton({ style }: { style?: ViewStyle }) {
    return (
        <View style={[styles.brandCard, style]}>
            <Skeleton width={80} height={80} borderRadius={40} style={{ marginBottom: 12 }} />
            <Skeleton width="60%" height={16} borderRadius={4} style={{ marginBottom: 6 }} />
            <Skeleton width="35%" height={12} borderRadius={4} />
        </View>
    );
}

export function NikeBrandCardSkeleton({ style }: { style?: ViewStyle }) {
    return (
        <View style={[styles.nikeCard, style]}>
            <Skeleton width={300} height={400} borderRadius={12} />
        </View>
    );
}

export function ProfileSkeleton() {
    return (
        <View style={styles.profileContainer}>
            <View style={{ alignItems: 'center', marginVertical: SPACING.xl }}>
                <Skeleton width={88} height={88} borderRadius={44} style={{ marginBottom: SPACING.m }} />
                <Skeleton width={160} height={20} borderRadius={6} style={{ marginBottom: 8 }} />
                <Skeleton width={120} height={14} borderRadius={4} style={{ marginBottom: SPACING.m }} />
                <View style={styles.statsRow}>
                    <Skeleton width={80} height={36} borderRadius={8} />
                    <Skeleton width={80} height={36} borderRadius={8} />
                </View>
            </View>
            <View style={{ paddingHorizontal: SPACING.m, marginTop: SPACING.l }}>
                <Skeleton width={120} height={14} borderRadius={4} style={{ marginBottom: SPACING.m }} />
                <Skeleton height={48} borderRadius={10} style={{ marginBottom: 8 }} />
                <Skeleton height={48} borderRadius={10} style={{ marginBottom: 8 }} />
                <Skeleton height={48} borderRadius={10} style={{ marginBottom: 8 }} />
            </View>
        </View>
    );
}

export function DetailSkeleton() {
    return (
        <View style={{ flex: 1, backgroundColor: COLORS.background }}>
            <Skeleton height={380} borderRadius={0} style={{ marginBottom: SPACING.l }} />
            <View style={{ paddingHorizontal: SPACING.l }}>
                <Skeleton width="40%" height={14} borderRadius={4} style={{ marginBottom: 8 }} />
                <Skeleton width="85%" height={24} borderRadius={6} style={{ marginBottom: 12 }} />
                <Skeleton width="30%" height={22} borderRadius={6} style={{ marginBottom: SPACING.l }} />
                <Skeleton width="100%" height={60} borderRadius={10} style={{ marginBottom: SPACING.l }} />
                <Skeleton width="100%" height={52} borderRadius={26} />
            </View>
        </View>
    );
}

export function ListSkeleton({ count = 4 }: { count?: number }) {
    return (
        <View style={styles.grid}>
            {Array.from({ length: count }).map((_, i) => (
                <ProductCardSkeleton key={i} style={{ width: '48%' }} />
            ))}
        </View>
    );
}

export default Skeleton;

const styles = StyleSheet.create({
    skeleton: {
        backgroundColor: '#E0E0E0',
    },
    card: {
        width: '100%',
        padding: SPACING.xs,
        marginBottom: SPACING.m,
    },
    brandCard: {
        width: '48%',
        alignItems: 'center',
        padding: SPACING.m,
        marginBottom: SPACING.l,
    },
    nikeCard: {
        width: 300,
        height: 400,
        marginRight: SPACING.m,
    },
    profileContainer: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 16,
        marginTop: SPACING.s,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: SPACING.m,
    },
});
