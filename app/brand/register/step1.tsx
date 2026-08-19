import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SPACING } from '../../../constants/theme';

export default function BrandRegisterStep1() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.content}
            >
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
                </TouchableOpacity>

                <View style={styles.header}>
                    <Text style={styles.title}>Welcome to ALTCLAN, we appreciate your trust in us to help sell your items.</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.tabContainer}>
                        <TouchableOpacity style={[styles.tab, styles.activeTab]}>
                            <Text style={styles.activeTabText}>Register</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.tab} onPress={() => router.push('/brands/login')}>
                            <Text style={styles.inactiveTabText}>Login</Text>
                        </TouchableOpacity>
                    </View>

                    <TextInput
                        style={styles.input}
                        placeholder="Email address"
                        placeholderTextColor="#666"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Password"
                        placeholderTextColor="#666"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Confirm password"
                        placeholderTextColor="#666"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry
                    />

                    <TouchableOpacity style={styles.nextButton} onPress={() => router.push('/brand/register/step2')}>
                        <Text style={styles.nextButtonText}>Signup</Text>
                    </TouchableOpacity>

                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000000', // Dark mode background
    },
    content: {
        flex: 1,
        padding: SPACING.l,
    },
    backButton: {
        marginBottom: SPACING.l,
    },
    header: {
        marginBottom: SPACING.xl,
    },
    title: {
        color: '#FFFFFF',
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
        paddingHorizontal: SPACING.xl,
    },
    form: {
        flex: 1,
        justifyContent: 'center',
    },
    tabContainer: {
        flexDirection: 'row',
        marginBottom: SPACING.l,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    tab: {
        flex: 1,
        paddingVertical: SPACING.m,
        alignItems: 'center',
    },
    activeTab: {
        borderBottomWidth: 2,
        borderBottomColor: '#FFFFFF',
    },
    activeTabText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    inactiveTabText: {
        color: '#666',
    },
    input: {
        backgroundColor: '#111',
        borderWidth: 1,
        borderColor: '#333',
        borderRadius: 8,
        padding: SPACING.m,
        color: '#FFFFFF',
        marginBottom: SPACING.m,
    },
    nextButton: {
        backgroundColor: '#FFFFFF',
        padding: SPACING.m,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: SPACING.l,
    },
    nextButtonText: {
        color: '#000000',
        fontWeight: 'bold',
    },
});
