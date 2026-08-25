import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { FONT_SIZES, SPACING } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

export default function BrandLoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { loginAsBrand } = useAuth();
    const router = useRouter();

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please enter both email and password');
            return;
        }

        try {
            setLoading(true);
            setError(null);
            await loginAsBrand({ email, password });
        } catch (err: any) {
            console.error('Brand login failed', err);
            const msg = err?.response?.data?.detail || err?.response?.data?.non_field_errors?.[0] || err?.message || 'Invalid credentials';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ title: 'Brand Login', headerShown: false }} />
            <View style={styles.content}>
                {/* Logo */}
                <View style={styles.logoSection}>
                    <View style={styles.logoIcon}>
                        <Ionicons name="storefront-outline" size={28} color="#fff" />
                    </View>
                    <Text style={styles.logoText}>ALTCLAN</Text>
                </View>

                <Text style={styles.title}>Brand Login</Text>
                <Text style={styles.subtitle}>Manage your brand and community</Text>

                {error && (
                    <View style={styles.errorContainer}>
                        <Text style={styles.errorText}>{error}</Text>
                    </View>
                )}

                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    placeholderTextColor="#888"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor="#888"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#000" />
                    ) : (
                        <Text style={styles.buttonText}>LOG IN</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity onPress={() => router.push('/brands/signup')}>
                    <Text style={styles.link}>
                        Don't have a brand account?{' '}
                        <Text style={styles.linkBold}>Register here</Text>
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    content: {
        flex: 1,
        padding: SPACING.xl,
        justifyContent: 'center',
    },
    logoSection: {
        alignItems: 'center',
        marginBottom: SPACING.xl,
    },
    logoIcon: {
        width: 52,
        height: 52,
        borderRadius: 12,
        backgroundColor: '#1a1a1a',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.s,
        borderWidth: 1,
        borderColor: '#333',
    },
    logoText: {
        fontSize: 20,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: 4,
    },
    title: {
        fontSize: FONT_SIZES.xxl,
        fontWeight: '800',
        color: '#fff',
        marginBottom: 4,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: FONT_SIZES.m,
        color: '#888',
        marginBottom: SPACING.xl,
        textAlign: 'center',
    },
    input: {
        backgroundColor: '#1a1a1a',
        borderWidth: 1,
        borderColor: '#333',
        borderRadius: 10,
        padding: SPACING.m,
        marginBottom: SPACING.m,
        fontSize: FONT_SIZES.m,
        color: '#fff',
    },
    button: {
        backgroundColor: '#E8A735',
        padding: SPACING.m,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: SPACING.s,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: '#000',
        fontSize: FONT_SIZES.m,
        fontWeight: '800',
        letterSpacing: 1,
    },
    link: {
        textAlign: 'center',
        marginTop: SPACING.l,
        color: '#888',
        fontSize: FONT_SIZES.s,
    },
    linkBold: {
        fontWeight: '700',
        color: '#E8A735',
    },
    errorContainer: {
        backgroundColor: 'rgba(255,0,0,0.1)',
        padding: SPACING.m,
        borderRadius: 8,
        marginBottom: SPACING.m,
        borderWidth: 1,
        borderColor: 'rgba(255,0,0,0.2)',
    },
    errorText: {
        color: '#ff6b6b',
        fontSize: FONT_SIZES.s,
    },
});
