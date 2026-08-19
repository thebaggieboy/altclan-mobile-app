import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';

export default function TrackOrderScreen() {
    const router = useRouter();

    // Mock Tracking Steps
    const steps = [
        { title: 'Order Placed', date: 'Oct 12, 10:30 AM', active: true, completed: true },
        { title: 'Processing', date: 'Oct 12, 02:00 PM', active: true, completed: true },
        { title: 'Shipped', date: 'Oct 13, 09:00 AM', active: true, completed: false }, // Current Status
        { title: 'Out for Delivery', date: 'Expected Oct 14', active: false, completed: false },
        { title: 'Delivered', date: 'Expected Oct 14', active: false, completed: false },
    ];

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Track Order</Text>
                <View style={{ width: 24 }} />
            </View>

            <View style={styles.content}>
                <View style={styles.mapPlaceholder}>
                    <Ionicons name="map-outline" size={64} color="#CCC" />
                    <Text style={styles.mapText}>Map View Placeholder</Text>
                </View>

                <View style={styles.timeline}>
                    {steps.map((step, index) => (
                        <View key={index} style={styles.stepRow}>
                            <View style={styles.stepIndicator}>
                                <View style={[
                                    styles.dot,
                                    step.completed ? styles.dotCompleted : (step.active ? styles.dotActive : styles.dotInactive)
                                ]}>
                                    {step.completed && <Ionicons name="checkmark" size={12} color="#FFF" />}
                                </View>
                                {index !== steps.length - 1 && (
                                    <View style={[
                                        styles.line,
                                        step.completed ? styles.lineCompleted : styles.lineInactive
                                    ]} />
                                )}
                            </View>
                            <View style={styles.stepContent}>
                                <Text style={[styles.stepTitle, step.active && styles.textActive]}>{step.title}</Text>
                                <Text style={styles.stepDate}>{step.date}</Text>
                            </View>
                        </View>
                    ))}
                </View>
            </View>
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
        flex: 1,
    },
    mapPlaceholder: {
        height: 200,
        backgroundColor: '#FAFAFA',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.xl,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    mapText: {
        marginTop: SPACING.s,
        color: '#AAA',
    },
    timeline: {
        paddingLeft: SPACING.s,
    },
    stepRow: {
        flexDirection: 'row',
        marginBottom: SPACING.l, // Spacing between steps including line height
        minHeight: 50,
    },
    stepIndicator: {
        alignItems: 'center',
        marginRight: SPACING.m,
        width: 24,
    },
    dot: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#EEE',
        zIndex: 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dotCompleted: {
        backgroundColor: '#000',
    },
    dotActive: {
        backgroundColor: '#000',
        borderWidth: 4,
        borderColor: '#EEE', // Ring effect
    },
    dotInactive: {
        backgroundColor: '#EEE',
    },
    line: {
        width: 2,
        flex: 1, // Fill remaining height
        backgroundColor: '#EEE',
        position: 'absolute',
        top: 20,
        bottom: -20, // Extend to next dot
        zIndex: 1,
        left: 11, // Center alignment fix
        marginLeft: -2,
    },
    lineCompleted: {
        backgroundColor: '#000',
    },
    lineInactive: {
        backgroundColor: '#EEE',
    },
    stepContent: {
        flex: 1,
        paddingTop: 0,
    },
    stepTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 2,
        color: '#888',
    },
    textActive: {
        color: '#000',
        fontWeight: 'bold',
        fontSize: 15,
    },
    stepDate: {
        fontSize: 12,
        color: '#AAA',
    },
});
