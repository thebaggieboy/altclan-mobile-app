import { useRouter } from 'expo-router';
import React from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, SPACING } from '../../../constants/theme';

export default function BrandRegisterLanding() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.logo}>ALTCLAN</Text>

                <View style={styles.imageContainer}>
                    {/* Placeholder for illustration from Figma */}
                    <View style={styles.placeholderImage}>
                        <Text style={styles.placeholderText}>Brand Illustration</Text>
                    </View>
                </View>

                <Text style={styles.title}>Join the altclan family.</Text>
                <Text style={styles.subtitle}>Sign up as a</Text>

                <View style={styles.roleContainer}>
                    <TouchableOpacity style={styles.roleCard} onPress={() => router.push('/brand/register/step1')}>
                        <View style={styles.iconPlaceholder} />
                        <Text style={styles.roleText}>Brand</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.roleCard} onPress={() => router.push('/(auth)/signup')}>
                        <View style={styles.iconPlaceholder} />
                        <Text style={styles.roleText}>Customer</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.loginText}>
                    Already have an account? <Text style={styles.loginLink} onPress={() => router.push('/brands/login')}>Log In</Text>
                </Text>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    content: {
        flex: 1,
        padding: SPACING.xl,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logo: {
        fontSize: 24,
        fontWeight: '900',
        marginBottom: SPACING.xxl,
        letterSpacing: 2,
    },
    imageContainer: {
        marginBottom: SPACING.xl,
        alignItems: 'center',
    },
    placeholderImage: {
        width: 200,
        height: 200,
        backgroundColor: '#F0F0F0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderText: {
        color: '#888',
    },
    title: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: SPACING.s,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textLight,
        marginBottom: SPACING.xl,
    },
    roleContainer: {
        flexDirection: 'row',
        gap: SPACING.l,
        marginBottom: SPACING.xxl,
    },
    roleCard: {
        width: 100,
        height: 120,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        padding: SPACING.m,
    },
    iconPlaceholder: {
        width: 40,
        height: 40,
        backgroundColor: '#000',
        marginBottom: SPACING.s,
        borderRadius: 4,
    },
    roleText: {
        fontWeight: '600',
    },
    loginText: {
        color: COLORS.textLight,
        marginTop: SPACING.l,
    },
    loginLink: {
        color: '#000',
        fontWeight: 'bold',
        textDecorationLine: 'underline',
    }

});
