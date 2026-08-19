import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';

export default function PaymentScreen() {
    const router = useRouter();
    const [selectedMethod, setSelectedMethod] = useState('');

    const PAYMENT_METHODS = [
        { id: 'card', label: 'Credit / Debit Card', icon: 'card-outline' },
        { id: 'bank', label: 'Bank Transfer', icon: 'business-outline' },
        { id: 'ussd', label: 'USSD', icon: 'keypad-outline' },
        { id: 'delivery', label: 'Pay on Delivery', icon: 'cash-outline' },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Payment Method</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.sectionTitle}>How would you like to pay?</Text>

                {PAYMENT_METHODS.map((method) => (
                    <TouchableOpacity
                        key={method.id}
                        style={[
                            styles.methodCard,
                            selectedMethod === method.id && styles.selectedMethod,
                        ]}
                        onPress={() => setSelectedMethod(method.id)}
                    >
                        <View style={styles.methodInfo}>
                            <Ionicons name={method.icon as any} size={24} color={COLORS.text} />
                            <Text style={styles.methodLabel}>{method.label}</Text>
                        </View>
                        <View
                            style={[
                                styles.radio,
                                selectedMethod === method.id && styles.radioSelected,
                            ]}
                        >
                            {selectedMethod === method.id && <View style={styles.radioInner} />}
                        </View>
                    </TouchableOpacity>
                ))}

                <View style={styles.secureBadge}>
                    <Ionicons name="lock-closed" size={16} color="#4CAF50" />
                    <Text style={styles.secureText}>Payments are secure and encrypted</Text>
                </View>

                <TouchableOpacity
                    style={[styles.continueButton, !selectedMethod && styles.disabledButton]}
                    disabled={!selectedMethod}
                    onPress={() => router.push('/checkout/summary')}
                >
                    <Text style={styles.continueButtonText}>Review Order</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.m,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
    },
    content: {
        padding: SPACING.l,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: SPACING.xl,
        color: COLORS.text,
    },
    methodCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: SPACING.l,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 8,
        marginBottom: SPACING.m,
        backgroundColor: '#FFFFFF',
    },
    selectedMethod: {
        borderColor: '#000000',
        backgroundColor: '#F9F9F9',
    },
    methodInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.m,
    },
    methodLabel: {
        fontSize: 16,
        fontWeight: '500',
        color: COLORS.text,
    },
    radio: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#E0E0E0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioSelected: {
        borderColor: '#000000',
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#000000',
    },
    secureBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: SPACING.xl,
        gap: SPACING.s,
    },
    secureText: {
        color: '#4CAF50',
        fontSize: 12,
        fontWeight: '500',
    },
    continueButton: {
        backgroundColor: '#000000',
        paddingVertical: SPACING.l,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: SPACING.xl,
    },
    disabledButton: {
        backgroundColor: '#CCCCCC',
    },
    continueButtonText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 16,
    },
});
