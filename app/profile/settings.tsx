import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';

export default function SettingsScreen() {
    const router = useRouter();
    const [notifications, setNotifications] = useState(true);
    const [darkMode, setDarkMode] = useState(false);

    const SettingItem = ({ title, type = 'link', value, onValueChange }: any) => (
        <View style={styles.item}>
            <Text style={styles.itemTitle}>{title}</Text>
            {type === 'switch' ? (
                <Switch
                    value={value}
                    onValueChange={onValueChange}
                    trackColor={{ false: '#767577', true: '#000' }}
                    thumbColor={'#f4f3f4'}
                />
            ) : (
                <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
            )}
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Account Settings</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.sectionHeader}>Preferences</Text>
                <SettingItem
                    title="Push Notifications"
                    type="switch"
                    value={notifications}
                    onValueChange={setNotifications}
                />
                <SettingItem
                    title="Dark Mode"
                    type="switch"
                    value={darkMode}
                    onValueChange={setDarkMode}
                />

                <Text style={styles.sectionHeader}>Security</Text>
                <TouchableOpacity>
                    <SettingItem title="Change Password" />
                </TouchableOpacity>
                <TouchableOpacity>
                    <SettingItem title="Two-Factor Authentication" />
                </TouchableOpacity>

                <Text style={styles.sectionHeader}>Legal</Text>
                <TouchableOpacity>
                    <SettingItem title="Terms of Service" />
                </TouchableOpacity>
                <TouchableOpacity>
                    <SettingItem title="Privacy Policy" />
                </TouchableOpacity>

                <TouchableOpacity style={styles.deleteButton}>
                    <Text style={styles.deleteText}>Delete Account</Text>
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
    sectionHeader: {
        fontSize: 12,
        fontWeight: 'bold',
        color: COLORS.textLight,
        marginBottom: SPACING.m,
        marginTop: SPACING.m,
        textTransform: 'uppercase',
    },
    item: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: SPACING.m,
        borderBottomWidth: 1,
        borderBottomColor: '#F9F9F9',
    },
    itemTitle: {
        fontSize: 14,
        color: COLORS.text,
    },
    deleteButton: {
        marginTop: SPACING.xl,
        alignItems: 'center',
        padding: SPACING.m,
    },
    deleteText: {
        color: 'red',
        fontWeight: 'bold',
    },
});
