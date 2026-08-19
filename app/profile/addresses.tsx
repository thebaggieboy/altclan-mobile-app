import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    FlatList,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';

export default function AddressBookScreen() {
    const router = useRouter();

    // Mock Addresses
    const [addresses, setAddresses] = useState([
        {
            id: '1',
            name: 'John Doe',
            address: '123 Fashion St, Lagos, Nigeria',
            phone: '+234 812 345 6789',
            default: true,
        },
        {
            id: '2',
            name: 'Work',
            address: '456 Business Rd, Abuja, Nigeria',
            phone: '+234 809 876 5432',
            default: false,
        },
    ]);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Address Book</Text>
                <TouchableOpacity>
                    <Ionicons name="add" size={24} color={COLORS.text} />
                </TouchableOpacity>
            </View>

            <FlatList
                data={addresses}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <View style={styles.cardHeader}>
                            <Text style={styles.name}>{item.name}</Text>
                            {item.default && <View style={styles.defaultBadge}><Text style={styles.defaultText}>DEFAULT</Text></View>}
                        </View>
                        <Text style={styles.details}>{item.address}</Text>
                        <Text style={styles.details}>{item.phone}</Text>

                        <View style={styles.actions}>
                            <TouchableOpacity style={styles.actionButton}>
                                <Text style={styles.actionText}>Edit</Text>
                            </TouchableOpacity>
                            <View style={styles.verticalDivider} />
                            <TouchableOpacity style={styles.actionButton}>
                                <Text style={styles.actionText}>Delete</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
            />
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
    list: {
        padding: SPACING.m,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 8,
        padding: SPACING.m,
        marginBottom: SPACING.m,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.s,
    },
    name: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    defaultBadge: {
        backgroundColor: '#000',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    defaultText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    details: {
        color: COLORS.textLight,
        marginBottom: 2,
        fontSize: 14,
    },
    actions: {
        flexDirection: 'row',
        marginTop: SPACING.m,
        borderTopWidth: 1,
        borderTopColor: '#F5F5F5',
        paddingTop: SPACING.s,
    },
    actionButton: {
        marginRight: SPACING.m,
    },
    actionText: {
        fontWeight: '600',
        fontSize: 12,
    },
    verticalDivider: {
        width: 1,
        height: '100%',
        backgroundColor: '#E0E0E0',
        marginRight: SPACING.m,
    },
});
