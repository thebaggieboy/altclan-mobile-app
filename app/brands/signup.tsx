import { Stack, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS, FONT_SIZES, SPACING } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

export default function BrandSignupScreen() {
    const [formData, setFormData] = useState({ email: '', password1: '', password2: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<any>(null);
    const { signupAsBrand } = useAuth();
    const router = useRouter();

    const handleSignup = async () => {
        try {
            setLoading(true);
            setError(null);

            if (formData.password1 !== formData.password2) {
                setError({ password: 'Passwords do not match' });
                return;
            }

            await signupAsBrand({
                email: formData.email.trim().toLowerCase(),
                password: formData.password1,
            });
        } catch (err: any) {
            console.error('Brand signup failed', err);
            const data = err.response?.data;
            if (typeof data === 'object' && data !== null) {
                setError(data);
            } else {
                setError({ general: err.message || 'Signup failed' });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ title: 'Brand Signup', headerShown: false }} />
            <View style={styles.content}>
                <Text style={styles.title}>Welcome to Altclan</Text>
                <Text style={styles.subtitle}>Signup as a brand</Text>

                {error?.email && (
                    <View style={styles.errorContainer}>
                        <Text style={styles.errorText}>{error.email}</Text>
                    </View>
                )}

                {error?.password && (
                    <View style={styles.errorContainer}>
                        <Text style={styles.errorText}>{error.password}</Text>
                    </View>
                )}

                {error?.general && (
                    <View style={styles.errorContainer}>
                        <Text style={styles.errorText}>{error.general}</Text>
                    </View>
                )}

                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    placeholderTextColor={COLORS.textLight}
                    value={formData.email}
                    onChangeText={(text) => setFormData({ ...formData, email: text })}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor={COLORS.textLight}
                    value={formData.password1}
                    onChangeText={(text) => setFormData({ ...formData, password1: text })}
                    secureTextEntry
                />

                <TextInput
                    style={styles.input}
                    placeholder="Confirm Password"
                    placeholderTextColor={COLORS.textLight}
                    value={formData.password2}
                    onChangeText={(text) => setFormData({ ...formData, password2: text })}
                    secureTextEntry
                />

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={handleSignup}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color={COLORS.textInverse} />
                    ) : (
                        <Text style={styles.buttonText}>Signup</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity onPress={() => router.push('/brands/login')}>
                    <Text style={styles.link}>
                        Already have an account? <Text style={styles.linkBold}>Login here</Text>
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        flex: 1,
        padding: SPACING.xl,
        justifyContent: 'center',
    },
    title: {
        fontSize: FONT_SIZES.xxl,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SPACING.s,
    },
    subtitle: {
        fontSize: FONT_SIZES.m,
        color: COLORS.textLight,
        marginBottom: SPACING.xl,
    },
    input: {
        backgroundColor: COLORS.secondary,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 8,
        padding: SPACING.m,
        marginBottom: SPACING.m,
        fontSize: FONT_SIZES.m,
        color: COLORS.text,
    },
    button: {
        backgroundColor: COLORS.primary,
        padding: SPACING.m,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: SPACING.m,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: COLORS.textInverse,
        fontSize: FONT_SIZES.m,
        fontWeight: 'bold',
    },
    link: {
        textAlign: 'center',
        marginTop: SPACING.l,
        color: COLORS.textLight,
        fontSize: FONT_SIZES.s,
    },
    linkBold: {
        fontWeight: 'bold',
        color: COLORS.text,
    },
    errorContainer: {
        backgroundColor: '#fee',
        padding: SPACING.m,
        borderRadius: 8,
        marginBottom: SPACING.m,
    },
    errorText: {
        color: '#c00',
        fontSize: FONT_SIZES.s,
    },
});
