import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
    Image,
    ImageBackground,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { COLORS, SPACING } from '../constants/theme';

interface NikeBrandCardProps {
    name: string;
    image: string;
    logo?: string;
    type?: string;
    onPress: () => void;
}

export default function NikeBrandCard({ name, image, logo, type, onPress }: NikeBrandCardProps) {
    const getImageUrl = (url: string) => {
        if (!url) return 'https://via.placeholder.com/400x300';
        return url.replace('http://', 'https://');
    };

    const logoUrl = logo ? logo.replace('http://', 'https://') : null;

    return (
        <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={styles.container}>
            <ImageBackground
                source={{ uri: getImageUrl(image) }}
                style={styles.imageBackground}
                imageStyle={styles.imageStyle}
            >
                {/* Brand Logo Badge in Top Corner */}
                {logoUrl && (
                    <View style={styles.logoBadgeContainer}>
                        <Image source={{ uri: logoUrl }} style={styles.logoBadge} />
                    </View>
                )}

                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.85)']}
                    style={styles.gradient}
                >
                    <View style={styles.content}>
                        <Text style={styles.brandName}>{name}</Text>
                        {type ? (
                            <Text style={styles.brandType}>{type}</Text>
                        ) : null}
                        <View style={styles.button}>
                            <Text style={styles.buttonText}>Shop Collection</Text>
                        </View>
                    </View>
                </LinearGradient>
            </ImageBackground>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        width: 300,
        height: 400,
        marginRight: SPACING.m,
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: '#F0F0F0',
    },
    imageBackground: {
        width: '100%',
        height: '100%',
    },
    imageStyle: {
        borderRadius: 12,
    },
    logoBadgeContainer: {
        position: 'absolute',
        top: SPACING.m,
        right: SPACING.m,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        padding: 4,
        borderRadius: 20,
        zIndex: 10,
    },
    logoBadge: {
        width: 32,
        height: 32,
        borderRadius: 16,
    },
    gradient: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: '50%',
        justifyContent: 'flex-end',
        padding: SPACING.l,
    },
    content: {
        alignItems: 'flex-start',
    },
    brandName: {
        fontSize: 28,
        fontWeight: '900', // Heavy bold like Nike
        color: COLORS.textInverse,
        marginBottom: 4,
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    brandType: {
        fontSize: 14,
        fontWeight: '600',
        color: 'rgba(255,255,255,0.7)',
        marginBottom: SPACING.m,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    button: {
        backgroundColor: COLORS.secondary,
        paddingHorizontal: SPACING.m,
        paddingVertical: SPACING.s,
        borderRadius: 20,
    },
    buttonText: {
        color: COLORS.text,
        fontWeight: '700',
        fontSize: 12,
    },
});
