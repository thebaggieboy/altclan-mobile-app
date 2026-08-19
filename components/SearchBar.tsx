import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { COLORS, FONT_SIZES, SPACING } from '../constants/theme';

interface SearchBarProps {
    placeholder?: string;
    onPress?: () => void;
    editable?: boolean;
}

export default function SearchBar({
    placeholder = 'Search products, brands...',
    onPress,
    editable = false
}: SearchBarProps) {
    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={0.7}
            disabled={!onPress}
        >
            <Ionicons name="search" size={20} color={COLORS.textLight} style={styles.icon} />
            <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor={COLORS.textLight}
                editable={editable}
                pointerEvents={editable ? 'auto' : 'none'}
            />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 8,
        paddingHorizontal: SPACING.m,
        paddingVertical: SPACING.s,
        marginHorizontal: SPACING.m,
        marginVertical: SPACING.s,
    },
    icon: {
        marginRight: SPACING.s,
    },
    input: {
        flex: 1,
        fontSize: FONT_SIZES.m,
        color: COLORS.text,
    },
});
