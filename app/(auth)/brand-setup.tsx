import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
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
import { useAuth } from '../../context/AuthContext';

// ─── Brand types from choices.py COMMUNITY_TYPE ───
const BRAND_TYPES = [
    'Clothing & Apparel',
    'Streetwear',
    'Kids Clothing',
    'Accessories',
    'Jewelleries',
    'Resale',
    'Thrift Store',
    'Arts & Aesthetics',
    'Footwears',
    'Enigmas',
    'Watches',
    'Skates',
    'Caps',
    'Masks',
    'Gothic',
    'Sportswear',
    'Native Attires',
    'Bags',
];

const BRAND_CATEGORIES = ['Original', 'Reseller'];

export default function BrandSetupScreen() {
    const router = useRouter();
    const { user, refreshUser } = useAuth();

    const [step, setStep] = useState(1); // 1: Info, 2: Logo, 3: Welcome
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Step 1 fields
    const [brandName, setBrandName] = useState('');
    const [brandBio, setBrandBio] = useState('');
    const [brandType, setBrandType] = useState('');
    const [brandCategory, setBrandCategory] = useState('');
    const [mobileNumber, setMobileNumber] = useState('');
    const [showTypePicker, setShowTypePicker] = useState(false);
    const [showCategoryPicker, setShowCategoryPicker] = useState(false);
    const [resellerAcknowledged, setResellerAcknowledged] = useState(false);

    // Step 2 fields
    const [logoUri, setLogoUri] = useState<string | null>(null);

    // ─── STEP 1: Submit brand info ───
    const handleSubmitInfo = async () => {
        setError('');
        if (!brandName.trim()) { setError('Brand name is required.'); return; }
        if (brandName.trim().length < 2) { setError('Brand name must be at least 2 characters.'); return; }
        if (!brandBio.trim()) { setError('Brand bio is required.'); return; }
        if (brandBio.trim().length < 10) { setError('Brand bio must be at least 10 characters.'); return; }
        if (!brandType) { setError('Please select a brand type.'); return; }
        if (!brandCategory) { setError('Please select a brand category.'); return; }
        if (brandCategory === 'Reseller' && !resellerAcknowledged) {
            setError('As a reseller, you must acknowledge the disclaimer.');
            return;
        }
        if (!mobileNumber.trim() || mobileNumber.trim().length < 10) {
            setError('Please enter a valid mobile number (at least 10 digits).');
            return;
        }

        try {
            setLoading(true);
            const userId = user?.id;
            if (!userId) throw new Error('User session not found. Please log in again.');

            const res = await fetch(
                `https://altclan-brands-api-1-1.onrender.com/api/users/${userId}/`,
                {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: user?.email,
                        brand_name: brandName.trim(),
                        brand_bio: brandBio.trim(),
                        brand_type: brandType,
                        brand_category: brandCategory,
                        mobile_number: mobileNumber.trim(),
                    }),
                }
            );

            if (!res.ok) {
                const data = await res.json().catch(() => null);
                if (data) {
                    const firstKey = Object.keys(data)[0];
                    const msg = firstKey
                        ? `${firstKey}: ${Array.isArray(data[firstKey]) ? data[firstKey][0] : data[firstKey]}`
                        : `Error ${res.status}`;
                    throw new Error(msg);
                }
                throw new Error(`Server error ${res.status}`);
            }

            await refreshUser();
            setStep(2);
        } catch (err: any) {
            setError(err?.message || 'Failed to save brand info.');
        } finally {
            setLoading(false);
        }
    };

    // ─── STEP 2: Pick & upload logo ───
    const pickImage = async () => {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
            Alert.alert('Permission needed', 'Please allow access to your photo library.');
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });
        if (!result.canceled && result.assets[0]) {
            setLogoUri(result.assets[0].uri);
        }
    };

    const handleUploadLogo = async () => {
        if (!logoUri) { setError('Please select a logo image.'); return; }
        setError('');

        try {
            setLoading(true);

            // Upload to Cloudinary
            const formData = new FormData();
            const filename = logoUri.split('/').pop() || 'logo.jpg';
            const match = /\.(\w+)$/.exec(filename);
            const ext = match ? match[1] : 'jpg';

            formData.append('file', {
                uri: logoUri,
                name: filename,
                type: `image/${ext}`,
            } as any);
            formData.append('upload_preset', 'altclan');

            const cloudRes = await fetch(
                'https://api.cloudinary.com/v1_1/baggieboy/image/upload',
                { method: 'POST', body: formData }
            );
            const cloudData = await cloudRes.json();

            if (!cloudData.url) throw new Error('Image upload failed. Please try again.');

            // Update user with logo URL
            const userId = user?.id;
            const updateRes = await fetch(
                `https://altclan-brands-api-1-1.onrender.com/api/users/${userId}/`,
                {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: user?.email,
                        brand_logo: cloudData.url,
                    }),
                }
            );

            if (!updateRes.ok) throw new Error('Failed to save logo.');

            await refreshUser();
            setStep(3);
        } catch (err: any) {
            setError(err?.message || 'Logo upload failed.');
        } finally {
            setLoading(false);
        }
    };

    // ─── RENDER ───
    if (step === 3) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.welcomeContainer}>
                    <View style={styles.welcomeIcon}>
                        <Ionicons name="checkmark-circle" size={80} color="#4CAF50" />
                    </View>
                    <Text style={styles.welcomeTitle}>Welcome Onboard! 🎉</Text>
                    <Text style={styles.welcomeSubtitle}>
                        Your brand <Text style={{ fontWeight: '800' }}>{brandName}</Text> is ready.
                        {'\n'}Start adding products and connect with customers.
                    </Text>
                    <TouchableOpacity
                        style={styles.welcomeBtn}
                        onPress={() => router.replace('/(tabs)')}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.welcomeBtnText}>Get Started</Text>
                        <Ionicons name="arrow-forward" size={20} color="#fff" />
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Progress */}
                    <View style={styles.progressRow}>
                        <View style={[styles.progressDot, step >= 1 && styles.progressDotActive]} />
                        <View style={[styles.progressLine, step >= 2 && styles.progressLineActive]} />
                        <View style={[styles.progressDot, step >= 2 && styles.progressDotActive]} />
                        <View style={[styles.progressLine, step >= 3 && styles.progressLineActive]} />
                        <View style={[styles.progressDot, step >= 3 && styles.progressDotActive]} />
                    </View>

                    <Text style={styles.stepLabel}>
                        {step === 1 ? 'Step 1 of 2 — Brand Info' : 'Step 2 of 2 — Brand Logo'}
                    </Text>

                    {/* Error */}
                    {!!error && (
                        <View style={styles.errorBox}>
                            <Ionicons name="alert-circle" size={18} color="#D32F2F" />
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    )}

                    {/* ── STEP 1: Brand Info ── */}
                    {step === 1 && (
                        <View>
                            <Text style={styles.sectionTitle}>About Your Brand</Text>
                            <Text style={styles.sectionSub}>Tell us about your brand to get started</Text>

                            {/* Brand Name */}
                            <Text style={styles.label}>Brand Name</Text>
                            <View style={styles.inputWrap}>
                                <Ionicons name="pricetag-outline" size={18} color="#999" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your brand name"
                                    placeholderTextColor="#999"
                                    value={brandName}
                                    onChangeText={setBrandName}
                                />
                            </View>

                            {/* Brand Bio */}
                            <Text style={styles.label}>Brand Bio</Text>
                            <View style={[styles.inputWrap, { height: 100, alignItems: 'flex-start', paddingTop: 12 }]}>
                                <Ionicons name="create-outline" size={18} color="#999" style={[styles.inputIcon, { marginTop: 2 }]} />
                                <TextInput
                                    style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                                    placeholder="Tell us about your brand..."
                                    placeholderTextColor="#999"
                                    value={brandBio}
                                    onChangeText={setBrandBio}
                                    multiline
                                />
                            </View>

                            {/* Brand Type Dropdown */}
                            <Text style={styles.label}>Brand Type</Text>
                            <TouchableOpacity
                                style={styles.dropdown}
                                onPress={() => setShowTypePicker(!showTypePicker)}
                            >
                                <Ionicons name="storefront-outline" size={18} color="#999" style={styles.inputIcon} />
                                <Text style={[styles.dropdownText, !brandType && { color: '#999' }]}>
                                    {brandType || 'Select brand type'}
                                </Text>
                                <Ionicons name={showTypePicker ? 'chevron-up' : 'chevron-down'} size={18} color="#999" />
                            </TouchableOpacity>
                            {showTypePicker && (
                                <View style={styles.pickerList}>
                                    <ScrollView nestedScrollEnabled style={{ maxHeight: 200 }}>
                                        {BRAND_TYPES.map((type) => (
                                            <TouchableOpacity
                                                key={type}
                                                style={[
                                                    styles.pickerItem,
                                                    brandType === type && styles.pickerItemActive,
                                                ]}
                                                onPress={() => {
                                                    setBrandType(type);
                                                    setShowTypePicker(false);
                                                }}
                                            >
                                                <Text style={[
                                                    styles.pickerItemText,
                                                    brandType === type && { fontWeight: '700', color: '#000' },
                                                ]}>
                                                    {type}
                                                </Text>
                                                {brandType === type && (
                                                    <Ionicons name="checkmark" size={18} color="#000" />
                                                )}
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            )}

                            {/* Brand Category Dropdown */}
                            <Text style={styles.label}>Brand Category</Text>
                            <TouchableOpacity
                                style={styles.dropdown}
                                onPress={() => setShowCategoryPicker(!showCategoryPicker)}
                            >
                                <Ionicons name="albums-outline" size={18} color="#999" style={styles.inputIcon} />
                                <Text style={[styles.dropdownText, !brandCategory && { color: '#999' }]}>
                                    {brandCategory || 'Select brand category'}
                                </Text>
                                <Ionicons name={showCategoryPicker ? 'chevron-up' : 'chevron-down'} size={18} color="#999" />
                            </TouchableOpacity>
                            {showCategoryPicker && (
                                <View style={styles.pickerList}>
                                    {BRAND_CATEGORIES.map((cat) => (
                                        <TouchableOpacity
                                            key={cat}
                                            style={[
                                                styles.pickerItem,
                                                brandCategory === cat && styles.pickerItemActive,
                                            ]}
                                            onPress={() => {
                                                setBrandCategory(cat);
                                                setShowCategoryPicker(false);
                                            }}
                                        >
                                            <Text style={[
                                                styles.pickerItemText,
                                                brandCategory === cat && { fontWeight: '700', color: '#000' },
                                            ]}>
                                                {cat}
                                            </Text>
                                            {brandCategory === cat && (
                                                <Ionicons name="checkmark" size={18} color="#000" />
                                            )}
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}

                            {/* Reseller Disclaimer */}
                            {brandCategory === 'Reseller' && (
                                <TouchableOpacity
                                    style={styles.disclaimerBox}
                                    onPress={() => setResellerAcknowledged(!resellerAcknowledged)}
                                    activeOpacity={0.8}
                                >
                                    <View style={[styles.checkbox, resellerAcknowledged && styles.checkboxActive]}>
                                        {resellerAcknowledged && <Ionicons name="checkmark" size={14} color="#fff" />}
                                    </View>
                                    <Text style={styles.disclaimerText}>
                                        I acknowledge that I am a vendor/reseller and not the original manufacturer.
                                    </Text>
                                </TouchableOpacity>
                            )}

                            {/* Mobile Number */}
                            <Text style={styles.label}>Mobile Number</Text>
                            <View style={styles.inputWrap}>
                                <Ionicons name="call-outline" size={18} color="#999" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your mobile number"
                                    placeholderTextColor="#999"
                                    value={mobileNumber}
                                    onChangeText={setMobileNumber}
                                    keyboardType="phone-pad"
                                />
                            </View>

                            <TouchableOpacity
                                style={[styles.submitBtn, loading && { opacity: 0.7 }]}
                                onPress={handleSubmitInfo}
                                disabled={loading}
                                activeOpacity={0.85}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Text style={styles.submitText}>Continue to Logo Upload</Text>
                                        <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 8 }} />
                                    </View>
                                )}
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* ── STEP 2: Logo Upload ── */}
                    {step === 2 && (
                        <View>
                            <Text style={styles.sectionTitle}>Upload Brand Logo</Text>
                            <Text style={styles.sectionSub}>
                                A clean, high-quality logo that represents your brand.
                            </Text>

                            <TouchableOpacity style={styles.logoPickerArea} onPress={pickImage} activeOpacity={0.8}>
                                {logoUri ? (
                                    <Image source={{ uri: logoUri }} style={styles.logoPreview} />
                                ) : (
                                    <View style={styles.logoPlaceholder}>
                                        <Ionicons name="camera-outline" size={40} color="#999" />
                                        <Text style={styles.logoPlaceholderText}>Tap to select logo</Text>
                                        <Text style={{ color: '#BBB', fontSize: 12, marginTop: 4 }}>PNG, JPG — Square recommended</Text>
                                    </View>
                                )}
                            </TouchableOpacity>

                            {logoUri && (
                                <TouchableOpacity onPress={pickImage} style={{ alignSelf: 'center', marginTop: 10 }}>
                                    <Text style={{ color: '#666', fontWeight: '600', textDecorationLine: 'underline' }}>Change Image</Text>
                                </TouchableOpacity>
                            )}

                            <View style={{ flexDirection: 'row', marginTop: 24, gap: 12 }}>
                                <TouchableOpacity
                                    style={[styles.submitBtn, { flex: 1, backgroundColor: '#F5F5F5' }]}
                                    onPress={() => {
                                        // Skip logo → go to welcome
                                        setStep(3);
                                    }}
                                >
                                    <Text style={[styles.submitText, { color: '#333' }]}>Skip for now</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.submitBtn, { flex: 2 }, loading && { opacity: 0.7 }]}
                                    onPress={handleUploadLogo}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <ActivityIndicator color="#fff" />
                                    ) : (
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Ionicons name="cloud-upload-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
                                            <Text style={styles.submitText}>Upload Logo</Text>
                                        </View>
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    scrollContent: { padding: 24, paddingBottom: 60 },
    progressRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
        marginTop: 8,
    },
    progressDot: {
        width: 12, height: 12, borderRadius: 6,
        backgroundColor: '#E0E0E0',
    },
    progressDotActive: { backgroundColor: '#000' },
    progressLine: {
        width: 60, height: 2,
        backgroundColor: '#E0E0E0',
        marginHorizontal: 4,
    },
    progressLineActive: { backgroundColor: '#000' },
    stepLabel: {
        textAlign: 'center',
        color: '#666',
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 20,
    },
    sectionTitle: { fontSize: 24, fontWeight: '800', color: '#000', marginBottom: 4 },
    sectionSub: { fontSize: 14, color: '#666', marginBottom: 24 },
    errorBox: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#FFEBEE', padding: 14, borderRadius: 12,
        marginBottom: 16, borderWidth: 1, borderColor: '#FFCDD2',
    },
    errorText: { color: '#C62828', fontSize: 13, marginLeft: 8, flex: 1 },
    label: { fontSize: 13, fontWeight: '600', color: '#333', marginBottom: 8, marginTop: 16, letterSpacing: 0.3 },
    inputWrap: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#F8F8F8', borderRadius: 12,
        borderWidth: 1, borderColor: '#E0E0E0', paddingHorizontal: 14,
    },
    inputIcon: { marginRight: 10 },
    input: { flex: 1, height: 50, fontSize: 15, color: '#000' },
    dropdown: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#F8F8F8', borderRadius: 12,
        borderWidth: 1, borderColor: '#E0E0E0', paddingHorizontal: 14,
        height: 50,
    },
    dropdownText: { flex: 1, fontSize: 15, color: '#000' },
    pickerList: {
        backgroundColor: '#fff', borderRadius: 12, marginTop: 4,
        borderWidth: 1, borderColor: '#E0E0E0',
        overflow: 'hidden',
    },
    pickerItem: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingHorizontal: 16, paddingVertical: 14,
        borderBottomWidth: 0.5, borderBottomColor: '#F0F0F0',
    },
    pickerItemActive: { backgroundColor: '#F5F5F5' },
    pickerItemText: { fontSize: 14, color: '#333' },
    disclaimerBox: {
        flexDirection: 'row', alignItems: 'flex-start',
        backgroundColor: '#E3F2FD', padding: 14, borderRadius: 12,
        borderWidth: 1, borderColor: '#BBDEFB', marginTop: 12,
    },
    checkbox: {
        width: 22, height: 22, borderRadius: 6,
        borderWidth: 2, borderColor: '#999',
        alignItems: 'center', justifyContent: 'center', marginRight: 10, marginTop: 2,
    },
    checkboxActive: { backgroundColor: '#000', borderColor: '#000' },
    disclaimerText: { color: '#1565C0', fontSize: 12, flex: 1, lineHeight: 18 },
    submitBtn: {
        backgroundColor: '#000', borderRadius: 14, paddingVertical: 16,
        alignItems: 'center', marginTop: 24,
    },
    submitText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
    logoPickerArea: {
        width: '100%', height: 200, borderRadius: 16,
        borderWidth: 2, borderColor: '#E0E0E0', borderStyle: 'dashed',
        backgroundColor: '#FAFAFA', overflow: 'hidden',
        alignItems: 'center', justifyContent: 'center',
    },
    logoPreview: { width: '100%', height: '100%', resizeMode: 'cover' },
    logoPlaceholder: { alignItems: 'center' },
    logoPlaceholderText: { color: '#666', fontSize: 14, fontWeight: '600', marginTop: 8 },
    welcomeContainer: {
        flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32,
    },
    welcomeIcon: { marginBottom: 24 },
    welcomeTitle: { fontSize: 28, fontWeight: '900', color: '#000', marginBottom: 12, textAlign: 'center' },
    welcomeSubtitle: {
        fontSize: 15, color: '#666', textAlign: 'center', lineHeight: 22, marginBottom: 40,
    },
    welcomeBtn: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#000', paddingVertical: 16, paddingHorizontal: 32,
        borderRadius: 30,
    },
    welcomeBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', marginRight: 8 },
});
