import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';

export default function OrderSuccessScreen() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <View style={styles.iconCircle}>
                    <Ionicons name="checkmark" size={48} color="#FFF" />
                </View>

                <Text style={styles.title}>Order Placed!</Text>
                <Text style={styles.subtitle}>
                    Thank you for shopping with Altclan. Your payment has been verified and your order is currently being processed.
                </Text>

                <View style={styles.infoCard}>
                    <View style={styles.infoRow}>
                        <Ionicons name="mail-outline" size={18} color="#666" />
                        <Text style={styles.infoText}>Receipt sent to your email</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Ionicons name="cube-outline" size={18} color="#666" />
                        <Text style={styles.infoText}>Track status in My Orders</Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.ordersButton}
                    onPress={() => router.replace('/orders')}
                    activeOpacity={0.85}
                >
                    <Text style={styles.ordersButtonText}>VIEW MY ORDERS</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.homeButton}
                    onPress={() => router.replace('/(tabs)')}
                    activeOpacity={0.7}
                >
                    <Text style={styles.homeButtonText}>CONTINUE SHOPPING</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: SPACING.xl,
    },
    iconCircle: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: '#10B981',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.l,
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 10,
        elevation: 6,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SPACING.s,
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.textLight,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: SPACING.xl,
    },
    infoCard: {
        width: '100%',
        backgroundColor: '#FAFAFA',
        borderRadius: 12,
        padding: SPACING.m,
        gap: 12,
        marginBottom: SPACING.xl,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    infoText: {
        fontSize: 13,
        color: COLORS.text,
        fontWeight: '500',
    },
    ordersButton: {
        width: '100%',
        backgroundColor: '#000',
        paddingVertical: SPACING.m + 2,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: SPACING.m,
    },
    ordersButtonText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 14,
        letterSpacing: 0.5,
    },
    homeButton: {
        paddingVertical: SPACING.s,
    },
    homeButtonText: {
        color: COLORS.textLight,
        fontWeight: '600',
        fontSize: 13,
        textDecorationLine: 'underline',
    },
});
