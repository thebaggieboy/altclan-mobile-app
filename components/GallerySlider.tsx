import React from 'react';
import { Dimensions, FlatList, Image, StyleSheet, Text, View } from 'react-native';
import { COLORS, SPACING } from '../constants/theme';

const { width } = Dimensions.get('window');

const GALLERY_IMAGES = [
    'https://images.unsplash.com/photo-1600269452121-4f2416e55c28?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
];

export default function GallerySlider() {
    return (
        <View style={styles.container}>
            <Text style={styles.header}>GALLERY</Text>
            <FlatList
                data={GALLERY_IMAGES}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                keyExtractor={(_, index) => index.toString()}
                renderItem={({ item }) => (
                    <View style={styles.slide}>
                        <Image source={{ uri: item }} style={styles.image} />
                        <View style={styles.overlay} />
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: SPACING.xl,
    },
    header: {
        fontSize: 20,
        fontWeight: '900',
        color: COLORS.text,
        marginLeft: SPACING.m,
        marginBottom: SPACING.m,
        letterSpacing: 1,
    },
    slide: {
        width: width - SPACING.m * 2,
        height: 250,
        marginLeft: SPACING.m,
        borderRadius: 12,
        overflow: 'hidden',
        marginRight: 0//SPACING.s,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.1)',
    },
});
