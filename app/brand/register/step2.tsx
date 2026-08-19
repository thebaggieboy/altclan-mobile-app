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

export default function BrandRegisterStep2() {
    const router = useRouter();
    const [brandName, setBrandName] = useState('');
    const [brandBio, setBrandBio] = useState('');
    const [mobileNumber, setMobileNumber] = useState('');

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.content}
            >
                <View style={styles.navHeader}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={24} color="#000" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Brand Register 2</Text>
                    <View style={{ width: 24 }} />
                </View>

                <Text style={styles.title}>About your brand</Text>
                <Text style={styles.subtitle}>Fill in some of your brand details</Text>

                <View style={styles.form}>
                    <TextInput
                        style={styles.input}
                        placeholder="Brand name"
                        placeholderTextColor="#666"
                        value={brandName}
                        onChangeText={setBrandName}
                    />
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Brand bio"
                        placeholderTextColor="#666"
                        value={brandBio}
                        onChangeText={setBrandBio}
                        multiline
                        numberOfLines={4}
                    />
                    {/* Reduced drop down placeholder */}
                    <View style={styles.dropdownPlaceholder}>
                        <Text style={styles.dropdownText}>Brand type</Text>
                        <Ionicons name="chevron-down" size={20} color="#666" />
                    </View>

                    <TextInput
                        style={styles.input}
                        placeholder="Mobile number"
                        placeholderTextColor="#666"
                        value={mobileNumber}
                        onChangeText={setMobileNumber}
                        keyboardType="phone-pad"
                    />

                    <TouchableOpacity style={styles.nextButton} onPress={() => router.push('/brand/register/step3')}>
                        <Text style={styles.nextButtonText}>Submit</Text>
                    </TouchableOpacity>

                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF', // Light mode for this step per screenshot (actually step 2 in screenshot is dark mode, but step 3 is white? wait, actually step 2 in screenshot is Black bg. Let me re-check screenshot 2)
        // Correction: Screenshot 2 shows "Brand Register 2" with Black background. My mistake. Adapting to Dark Mode.
        backgroundColor: '#000000',
    },
    content: {
        flex: 1,
        padding: SPACING.l,
    },
    navHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.xl,
    },
    headerTitle: {
        color: '#666', // Faded header title
        fontSize: 14,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: SPACING.s,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 14,
        color: '#888',
        marginBottom: SPACING.xl,
        textAlign: 'center',
    },
    form: {
        flex: 1,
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
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    dropdownPlaceholder: {
        backgroundColor: '#111',
        borderWidth: 1,
        borderColor: '#333',
        borderRadius: 8,
        padding: SPACING.m,
        marginBottom: SPACING.m,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dropdownText: {
        color: '#666',
    },
    nextButton: {
        backgroundColor: '#FFFFFF',
        padding: SPACING.m,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: SPACING.l,
        alignSelf: 'center', // Center button
        width: '50%', // Smaller width button
    },
    nextButtonText: {
        color: '#000000',
        fontWeight: 'bold',
    },
});
