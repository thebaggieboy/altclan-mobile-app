import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import ImagePickerButton from '../../components/ImagePickerButton';
import { COLORS, SPACING } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { sendMerchandiseAlertEmail } from '../../services/email';
import { notifyMerchandiseCreated } from '../../services/notifications';
import { createProduct } from '../../services/products';

export default function AddProductScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        merchandise_name: '',
        merchandise_type: '',
        price: '',
        merchandise_description: '',
        merchandise_details: '',
        display_image: '',
        available_sizes: '',
        available_colors: '',
        labels: 'New Merchandise',
        merchandise_gender: 'unisex',
    });

    const updateField = (key: string, value: string) => {
        setForm(prev => ({ ...prev, [key]: value }));
    };

    const handleSubmit = async () => {
        if (!form.merchandise_name.trim()) {
            Alert.alert('Error', 'Product name is required');
            return;
        }
        if (!form.price || isNaN(Number(form.price))) {
            Alert.alert('Error', 'Valid price is required');
            return;
        }

        try {
            setLoading(true);
            const data = {
                ...form,
                price: parseFloat(form.price),
                brand_name: user?.brand_name || user?.username || '',
                available_sizes: form.available_sizes
                    ? form.available_sizes.split(',').map(s => s.trim()).filter(Boolean)
                    : [],
                available_colors: form.available_colors
                    ? form.available_colors.split(',').map(s => s.trim()).filter(Boolean)
                    : [],
            };
            await createProduct(data);

            // Push Notification & Email Dispatch
            await notifyMerchandiseCreated(form.merchandise_name.trim(), user?.id);
            if (user?.email) {
                await sendMerchandiseAlertEmail(user.email, form.merchandise_name.trim());
            }

            Alert.alert('Success', 'Merchandise created and listed successfully!', [
                { text: 'OK', onPress: () => router.back() },
            ]);
        } catch (e: any) {
            const msg = e?.response?.data?.detail || e?.message || 'Failed to create product';
            Alert.alert('Error', String(msg));
        } finally {
            setLoading(false);
        }
    };

    const InputField = ({ label, field, placeholder, multiline, keyboardType }: any) => (
        <View style={styles.fieldContainer}>
            <Text style={styles.label}>{label}</Text>
            <TextInput
                style={[styles.input, multiline && styles.textArea]}
                placeholder={placeholder}
                placeholderTextColor="#bbb"
                value={form[field as keyof typeof form]}
                onChangeText={(text) => updateField(field, text)}
                multiline={multiline}
                numberOfLines={multiline ? 4 : 1}
                keyboardType={keyboardType || 'default'}
            />
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Add Product</Text>
                <View style={{ width: 24 }} />
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>
                    <InputField label="Product Name *" field="merchandise_name" placeholder="e.g. Classic White Tee" />

                    <View style={styles.row}>
                        <View style={{ flex: 1 }}>
                            <InputField label="Category" field="merchandise_type" placeholder="e.g. T-Shirt" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <InputField label="Price (₦) *" field="price" placeholder="0.00" keyboardType="numeric" />
                        </View>
                    </View>

                    <InputField label="Description" field="merchandise_description" placeholder="Product description..." multiline />
                    <InputField label="Details" field="merchandise_details" placeholder="Material, care instructions..." multiline />
                    
                    <Text style={styles.label}>Product Image</Text>
                    <ImagePickerButton
                        imageUri={form.display_image || null}
                        onImageSelected={(uri) => updateField('display_image', uri)}
                        label="Upload Merchandise Photo"
                    />
                    <InputField label="Or Image URL" field="display_image" placeholder="https://..." />

                    <View style={styles.row}>
                        <View style={{ flex: 1 }}>
                            <InputField label="Sizes" field="available_sizes" placeholder="S, M, L, XL" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <InputField label="Colors" field="available_colors" placeholder="Black, White" />
                        </View>
                    </View>

                    {/* Gender selector */}
                    <View style={styles.fieldContainer}>
                        <Text style={styles.label}>Gender</Text>
                        <View style={styles.genderRow}>
                            {['unisex', 'men', 'women'].map(g => (
                                <TouchableOpacity
                                    key={g}
                                    style={[styles.genderBtn, form.merchandise_gender === g && styles.genderActive]}
                                    onPress={() => updateField('merchandise_gender', g)}
                                >
                                    <Text style={[styles.genderText, form.merchandise_gender === g && styles.genderActiveText]}>
                                        {g.charAt(0).toUpperCase() + g.slice(1)}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Label selector */}
                    <View style={styles.fieldContainer}>
                        <Text style={styles.label}>Label</Text>
                        <View style={styles.genderRow}>
                            {['New Merchandise', 'Limited Stock', 'Resale'].map(l => (
                                <TouchableOpacity
                                    key={l}
                                    style={[styles.genderBtn, form.labels === l && styles.genderActive]}
                                    onPress={() => updateField('labels', l)}
                                >
                                    <Text style={[styles.genderText, form.labels === l && styles.genderActiveText]}>
                                        {l}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <TouchableOpacity
                        style={[styles.submitBtn, loading && { opacity: 0.6 }]}
                        onPress={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.submitText}>CREATE PRODUCT</Text>
                        )}
                    </TouchableOpacity>

                    <View style={{ height: 40 }} />
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    header: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        padding: SPACING.m, borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
    },
    headerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
    form: { padding: SPACING.l },
    fieldContainer: { marginBottom: SPACING.m },
    label: { fontSize: 12, fontWeight: '600', color: '#666', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: {
        borderWidth: 1.5, borderColor: '#e5e5e5', borderRadius: 12,
        paddingHorizontal: 14, height: 48, fontSize: 14, color: COLORS.text, backgroundColor: '#fafafa',
    },
    textArea: { height: 100, paddingTop: 14, textAlignVertical: 'top' },
    row: { flexDirection: 'row', gap: 12 },
    genderRow: { flexDirection: 'row', gap: 8 },
    genderBtn: {
        flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5,
        borderColor: '#e5e5e5', alignItems: 'center', backgroundColor: '#fafafa',
    },
    genderActive: { borderColor: '#000', backgroundColor: '#000' },
    genderText: { fontSize: 12, fontWeight: '600', color: '#666' },
    genderActiveText: { color: '#fff' },
    submitBtn: {
        backgroundColor: '#000', height: 52, borderRadius: 26,
        justifyContent: 'center', alignItems: 'center', marginTop: SPACING.l,
    },
    submitText: { color: '#fff', fontSize: 14, fontWeight: '800', letterSpacing: 1.5 },
});
