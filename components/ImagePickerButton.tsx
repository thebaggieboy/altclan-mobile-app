import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ImagePickerButtonProps {
    imageUri: string | null;
    onImageSelected: (uri: string) => void;
    label?: string;
}

export default function ImagePickerButton({ imageUri, onImageSelected, label = 'Upload Photo' }: ImagePickerButtonProps) {
    const handlePickImage = async () => {
        try {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission Needed', 'Please allow access to your photo library to upload pictures.');
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                onImageSelected(result.assets[0].uri);
            }
        } catch (error) {
            console.error('Image picker error:', error);
            Alert.alert('Error', 'Failed to select image from device.');
        }
    };

    return (
        <TouchableOpacity style={styles.container} onPress={handlePickImage} activeOpacity={0.8}>
            {imageUri ? (
                <View style={styles.previewContainer}>
                    <Image source={{ uri: imageUri }} style={styles.previewImage} />
                    <View style={styles.badge}>
                        <Ionicons name="camera" size={14} color="#FFF" />
                    </View>
                </View>
            ) : (
                <View style={styles.placeholderContainer}>
                    <Ionicons name="camera-outline" size={28} color="#666" />
                    <Text style={styles.labelText}>{label}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        height: 140,
        backgroundColor: '#FAFAFA',
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: '#EAEAEA',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        marginVertical: 8,
    },
    previewContainer: {
        width: '100%',
        height: '100%',
        position: 'relative',
    },
    previewImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    badge: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        backgroundColor: 'rgba(0,0,0,0.65)',
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderContainer: {
        alignItems: 'center',
        gap: 6,
    },
    labelText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#666',
    },
});
