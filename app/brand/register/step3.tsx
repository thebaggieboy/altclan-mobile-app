import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SPACING } from '../../../constants/theme';

export default function BrandRegisterStep3() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <View style={styles.navHeader}>
                    <TouchableOpacity onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={24} color="#000" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Brand Register 3</Text>
                    <View style={{ width: 24 }} />
                </View>

                <Text style={styles.title}>About your brand</Text>
                <Text style={styles.subtitle}>Fill in some of your brand details</Text>

                <View style={styles.uploadContainer}>
                    <Text style={styles.label}>Brand Logo</Text>
                    <Text style={styles.description}>
                        Make sure it is readable to upload a clean, well compressed and good quality image as your logo.
                    </Text>

                    <TouchableOpacity style={styles.uploadBox}>
                        <Ionicons name="cloud-upload-outline" size={40} color="#666" />
                        <Text style={styles.uploadText}>Click to upload or drag and drop</Text>
                        <Text style={styles.uploadSubtext}>SVG, PNG, JPG or GIF</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.submitButton} onPress={() => router.push('/(tabs)')}>
                    <Text style={styles.submitButtonText}>Submit</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000000', // Dark mode based on screenshot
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
        color: '#666',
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
    uploadContainer: {
        marginBottom: SPACING.xxl,
    },
    label: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        marginBottom: SPACING.s,
    },
    description: {
        color: '#888',
        fontSize: 12,
        marginBottom: SPACING.l,
        lineHeight: 18,
    },
    uploadBox: {
        borderWidth: 1,
        borderColor: '#333',
        borderStyle: 'dashed',
        borderRadius: 8,
        height: 150,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#111',
    },
    uploadText: {
        color: '#FFFFFF',
        marginTop: SPACING.m,
        fontWeight: '600',
    },
    uploadSubtext: {
        color: '#666',
        marginTop: SPACING.s,
        fontSize: 12,
    },
    submitButton: {
        backgroundColor: '#FFFFFF',
        padding: SPACING.m,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 'auto',
        marginBottom: SPACING.xl,
        alignSelf: 'center',
        width: '50%',
    },
    submitButtonText: {
        color: '#000000',
        fontWeight: 'bold',
    },
});
