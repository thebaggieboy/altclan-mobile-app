import { Ionicons } from '@expo/vector-icons';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [loginType, setLoginType] = useState<'customer' | 'brand'>('customer');
    const { login, loginAsBrand } = useAuth();
    const router = useRouter();

    const handleLogin = async () => {
        setError('');

        if (!email.trim()) {
            setError('Please enter your email address');
            return;
        }
        if (!password) {
            setError('Please enter your password');
            return;
        }

        try {
            setLoading(true);
            const credentials = {
                email: email.trim().toLowerCase(),
                password,
                username: email.trim().toLowerCase(),
            };

            if (loginType === 'brand') {
                await loginAsBrand(credentials);
            } else {
                await login(credentials);
            }
        } catch (err: any) {
            let message = err?.message || 'Login failed. Please try again.';
            // Error extraction is already handled in auth.ts, but fallback for safety
            if (err?.response?.data) {
                const data = err.response.data;
                if (typeof data === 'string') message = data;
                else if (data.detail) message = data.detail;
                else if (data.non_field_errors) {
                    message = Array.isArray(data.non_field_errors)
                        ? data.non_field_errors.join('. ')
                        : data.non_field_errors;
                }
            }
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Back button */}
                    <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                    </TouchableOpacity>

                    <View style={styles.content}>
                        {/* Logo */}
                        <Text style={styles.logoText}>ALTCLAN</Text>

                        <Text style={styles.title}>Welcome back</Text>
                        <Text style={styles.subtitle}>Log in to your account to continue</Text>

                        {/* Toggle: Customer / Brand */}
                        <View style={styles.toggleRow}>
                            <TouchableOpacity
                                style={[
                                    styles.toggleBtn,
                                    loginType === 'customer' && styles.toggleActive,
                                ]}
                                onPress={() => { setLoginType('customer'); setError(''); }}
                            >
                                <Ionicons
                                    name="person-outline"
                                    size={16}
                                    color={loginType === 'customer' ? '#fff' : '#666'}
                                    style={{ marginRight: 6 }}
                                />
                                <Text
                                    style={[
                                        styles.toggleText,
                                        loginType === 'customer' && styles.toggleTextActive,
                                    ]}
                                >
                                    Customer
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.toggleBtn,
                                    loginType === 'brand' && styles.toggleActive,
                                ]}
                                onPress={() => { setLoginType('brand'); setError(''); }}
                            >
                                <Ionicons
                                    name="storefront-outline"
                                    size={16}
                                    color={loginType === 'brand' ? '#fff' : '#666'}
                                    style={{ marginRight: 6 }}
                                />
                                <Text
                                    style={[
                                        styles.toggleText,
                                        loginType === 'brand' && styles.toggleTextActive,
                                    ]}
                                >
                                    Brand
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Error message */}
                        {error ? (
                            <View style={styles.errorContainer}>
                                <Ionicons name="alert-circle" size={18} color="#D32F2F" />
                                <Text style={styles.errorText}>{error}</Text>
                            </View>
                        ) : null}

                        {/* Email input */}
                        <View style={styles.inputContainer}>
                            <Ionicons name="mail-outline" size={20} color={COLORS.textLight} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Email address"
                                placeholderTextColor={COLORS.textLight}
                                value={email}
                                onChangeText={(text) => { setEmail(text); setError(''); }}
                                autoCapitalize="none"
                                keyboardType="email-address"
                                autoComplete="email"
                                returnKeyType="next"
                            />
                        </View>

                        {/* Password input */}
                        <View style={styles.inputContainer}>
                            <Ionicons name="lock-closed-outline" size={20} color={COLORS.textLight} style={styles.inputIcon} />
                            <TextInput
                                style={[styles.input, { flex: 1 }]}
                                placeholder="Password"
                                placeholderTextColor={COLORS.textLight}
                                value={password}
                                onChangeText={(text) => { setPassword(text); setError(''); }}
                                secureTextEntry={!showPassword}
                                autoComplete="password"
                                returnKeyType="done"
                                onSubmitEditing={handleLogin}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                                <Ionicons
                                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                    size={20}
                                    color={COLORS.textLight}
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Login button */}
                        <TouchableOpacity
                            style={[styles.button, loading && styles.buttonDisabled]}
                            onPress={handleLogin}
                            disabled={loading}
                            activeOpacity={0.85}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" size="small" />
                            ) : (
                                <Text style={styles.buttonText}>
                                    {loginType === 'brand' ? 'LOG IN AS BRAND' : 'LOG IN'}
                                </Text>
                            )}
                        </TouchableOpacity>

                        {/* Footer */}
                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Don't have an account? </Text>
                            <Link href="/(auth)/signup" asChild>
                                <TouchableOpacity>
                                    <Text style={styles.link}>Sign up</Text>
                                </TouchableOpacity>
                            </Link>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        flexGrow: 1,
    },
    backButton: {
        padding: SPACING.m,
        alignSelf: 'flex-start',
    },
    content: {
        flex: 1,
        padding: SPACING.l,
        justifyContent: 'center',
    },
    logoText: {
        fontSize: 28,
        fontWeight: '900',
        color: COLORS.text,
        textAlign: 'center',
        marginBottom: SPACING.xl,
        letterSpacing: 4,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.textLight,
        marginBottom: SPACING.l,
    },
    toggleRow: {
        flexDirection: 'row',
        backgroundColor: '#F5F5F5',
        borderRadius: 12,
        padding: 4,
        marginBottom: 20,
    },
    toggleBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 10,
    },
    toggleActive: {
        backgroundColor: '#000',
    },
    toggleText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
    },
    toggleTextActive: {
        color: '#fff',
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFEBEE',
        borderWidth: 1,
        borderColor: '#FFCDD2',
        borderRadius: 10,
        padding: 12,
        marginBottom: SPACING.m,
        gap: 8,
    },
    errorText: {
        color: '#C62828',
        fontSize: 13,
        fontWeight: '500',
        flex: 1,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: COLORS.border,
        borderRadius: 12,
        marginBottom: SPACING.m,
        backgroundColor: '#fafafa',
    },
    inputIcon: {
        paddingLeft: 14,
    },
    input: {
        flex: 1,
        height: 52,
        paddingHorizontal: 12,
        fontSize: 15,
        color: COLORS.text,
    },
    eyeButton: {
        padding: 14,
    },
    button: {
        backgroundColor: '#000',
        height: 52,
        borderRadius: 26,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: SPACING.s,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '800',
        letterSpacing: 1.5,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: SPACING.xl,
    },
    footerText: {
        color: COLORS.textLight,
        fontSize: 14,
    },
    link: {
        color: '#000',
        fontSize: 14,
        fontWeight: '700',
        textDecorationLine: 'underline',
    },
});
