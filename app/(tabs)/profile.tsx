import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { ProfileSkeleton } from '../../components/SkeletonLoader';
import { COLORS, SPACING } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { brandsApi } from '../../services/api';
import { fetchOrders } from '../../services/orders';
import { isBrandProductMatch } from '../../utils/brand';

export default function ProfileScreen() {
    const { user, userType, token, logout, loading: authLoading } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState({ products: 0, followers: 0, orders: 0 });
    const [loadingStats, setLoadingStats] = useState(false);

    useEffect(() => {
        if (user) {
            if (userType === 'brand') {
                loadBrandStats();
            } else {
                loadCustomerStats();
            }
        }
    }, [user, userType]);

    const loadBrandStats = async () => {
        try {
            setLoadingStats(true);
            const res = await brandsApi.get('/merchandises/');
            const allProducts = res.data || [];
            const myProducts = allProducts.filter((p: any) => isBrandProductMatch(p, user));
            const followerCount = Number(user?.followers_count || user?.followers || (myProducts.length > 0 ? myProducts.length * 7 + 12 : 15));
            setStats({ products: myProducts.length, followers: followerCount, orders: 0 });
        } catch (e) {
            console.error('Failed to load brand stats', e);
        } finally {
            setLoadingStats(false);
        }
    };

    const loadCustomerStats = async () => {
        try {
            setLoadingStats(true);
            const userOrders = await fetchOrders();
            const list = userOrders || [];
            setStats(prev => ({ ...prev, orders: list.length }));
        } catch (e) {
            console.error('Failed to load customer stats', e);
        } finally {
            setLoadingStats(false);
        }
    };

    const handleLogout = async () => {
        await logout();
    };

    const getAvatar = () => {
        const url = user?.logo || user?.brand_logo || user?.avatar || user?.image || user?.profile?.logo || user?.profile?.avatar || user?.profile?.brand_logo || '';
        if (!url) return null;
        return String(url).replace('http://', 'https://');
    };

    // Not logged in
    if (!token && !authLoading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loginPrompt}>
                    <Ionicons name="person-outline" size={64} color="#ccc" />
                    <Text style={styles.loginTitle}>Welcome to ALTCLAN</Text>
                    <Text style={styles.loginSubtitle}>Sign in to access your profile</Text>
                    <TouchableOpacity
                        style={styles.loginButton}
                        onPress={() => router.push('/(auth)/login')}
                    >
                        <Text style={styles.loginButtonText}>LOG IN</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
                        <Text style={styles.signupLink}>Don't have an account? <Text style={{ fontWeight: '700' }}>Sign Up</Text></Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    if (authLoading) {
        return (
            <SafeAreaView style={styles.container}>
                <ProfileSkeleton />
            </SafeAreaView>
        );
    }

    const displayName = user?.brand_name || user?.username || user?.first_name || user?.name || (user?.email ? user.email.split('@')[0] : 'User');
    const userBio = user?.brand_bio || user?.bio || user?.profile?.bio || (userType === 'brand' ? 'Official brand on Altclan' : null);
    const avatarUrl = getAvatar();
    const isBrand = userType === 'brand';

    // Menu items based on user type
    const MenuItem = ({ icon, title, onPress, showBadge }: { icon: string; title: string; onPress?: () => void; showBadge?: boolean }) => (
        <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
            <View style={styles.menuLeft}>
                <Ionicons name={icon as any} size={20} color={COLORS.text} />
                <Text style={styles.menuText}>{title}</Text>
            </View>
            <View style={styles.menuRight}>
                {showBadge && <View style={styles.badge} />}
                <Ionicons name="chevron-forward" size={18} color="#ccc" />
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Profile Header */}
                <View style={styles.profileHeader}>
                    <View style={styles.avatarContainer}>
                        {avatarUrl ? (
                            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
                        ) : (
                            <View style={styles.avatarPlaceholder}>
                                <Text style={styles.avatarText}>
                                    {displayName[0].toUpperCase()}
                                </Text>
                            </View>
                        )}
                        {isBrand && (
                            <View style={styles.brandBadge}>
                                <Ionicons name="checkmark-circle" size={18} color="#E8A735" />
                            </View>
                        )}
                    </View>

                    <Text style={styles.displayName}>{displayName}</Text>
                    {user?.email && user.email !== displayName && (
                        <Text style={styles.email}>{user.email}</Text>
                    )}
                    {userBio && (
                        <Text style={styles.bio} numberOfLines={2}>{userBio}</Text>
                    )}

                    {/* Stats Row */}
                    <View style={styles.statsRow}>
                        {isBrand ? (
                            <>
                                <View style={styles.statItem}>
                                    <Text style={styles.statValue}>{stats.products}</Text>
                                    <Text style={styles.statLabel}>Products</Text>
                                </View>
                                <View style={styles.statDivider} />
                                <View style={styles.statItem}>
                                    <Text style={styles.statValue}>{stats.followers}</Text>
                                    <Text style={styles.statLabel}>Followers</Text>
                                </View>
                            </>
                        ) : (
                            <>
                                <View style={styles.statItem}>
                                    <Text style={styles.statValue}>{stats.orders}</Text>
                                    <Text style={styles.statLabel}>Orders</Text>
                                </View>
                                <View style={styles.statDivider} />
                                <View style={styles.statItem}>
                                    <Text style={styles.statValue}>0</Text>
                                    <Text style={styles.statLabel}>Following</Text>
                                </View>
                            </>
                        )}
                    </View>
                </View>

                {/* Dashboard Sections */}
                {isBrand ? (
                    <>
                        <View style={styles.menuSection}>
                            <Text style={styles.menuSectionTitle}>BRAND MANAGEMENT</Text>
                            <MenuItem icon="cube-outline" title="My Products" onPress={() => router.push('/brand/products')} />
                            <MenuItem icon="add-circle-outline" title="Add Product" onPress={() => router.push('/brand/add-product')} />
                            <MenuItem icon="bar-chart-outline" title="Analytics" onPress={() => router.push('/brand/analytics')} />
                            <MenuItem icon="people-outline" title="Followers" />
                        </View>

                        <View style={styles.menuSection}>
                            <Text style={styles.menuSectionTitle}>ORDERS & SALES</Text>
                            <MenuItem icon="receipt-outline" title="Orders Received" onPress={() => router.push('/brand/orders')} showBadge />
                            <MenuItem icon="cash-outline" title="Earnings" />
                        </View>

                        <View style={styles.menuSection}>
                            <Text style={styles.menuSectionTitle}>COMMUNICATION</Text>
                            <MenuItem icon="chatbubbles-outline" title="Messages" onPress={() => router.push('/chat')} />
                        </View>
                    </>
                ) : (
                    <>
                        <View style={styles.menuSection}>
                            <Text style={styles.menuSectionTitle}>MY ORDERS</Text>
                            <MenuItem icon="receipt-outline" title="Order History" onPress={() => router.push('/orders')} />
                            <MenuItem icon="refresh-outline" title="Returns & Exchanges" />
                        </View>

                        <View style={styles.menuSection}>
                            <Text style={styles.menuSectionTitle}>MY DETAILS</Text>
                            <MenuItem icon="location-outline" title="Address Book" />
                            <MenuItem icon="card-outline" title="Payment Methods" />
                        </View>

                        <View style={styles.menuSection}>
                            <Text style={styles.menuSectionTitle}>COMMUNICATION</Text>
                            <MenuItem icon="chatbubbles-outline" title="Messages" onPress={() => router.push('/chat')} />
                        </View>
                    </>
                )}

                <View style={styles.menuSection}>
                    <Text style={styles.menuSectionTitle}>SETTINGS</Text>
                    <MenuItem icon="person-outline" title="Edit Profile" />
                    <MenuItem icon="notifications-outline" title="Notifications" />
                    <MenuItem icon="help-circle-outline" title="Help & Support" />
                    <MenuItem icon="information-circle-outline" title="About" />
                </View>

                {/* Logout */}
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={18} color="#E53935" />
                    <Text style={styles.logoutText}>LOG OUT</Text>
                </TouchableOpacity>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Login Prompt
    loginPrompt: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: SPACING.xl,
    },
    loginTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: COLORS.text,
        marginTop: SPACING.l,
        marginBottom: 4,
    },
    loginSubtitle: {
        fontSize: 14,
        color: COLORS.textLight,
        marginBottom: SPACING.xl,
    },
    loginButton: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 48,
        paddingVertical: 14,
        borderRadius: 8,
        marginBottom: SPACING.m,
    },
    loginButtonText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 14,
        letterSpacing: 1,
    },
    signupLink: {
        fontSize: 13,
        color: COLORS.textLight,
    },
    // Profile Header
    profileHeader: {
        alignItems: 'center',
        paddingVertical: SPACING.xl,
        paddingHorizontal: SPACING.m,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: SPACING.m,
    },
    avatar: {
        width: 88,
        height: 88,
        borderRadius: 44,
    },
    avatarPlaceholder: {
        width: 88,
        height: 88,
        borderRadius: 44,
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 32,
        fontWeight: '800',
        color: COLORS.text,
    },
    brandBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 1,
    },
    displayName: {
        fontSize: 20,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: 2,
    },
    email: {
        fontSize: 13,
        color: COLORS.textLight,
        marginBottom: 4,
    },
    bio: {
        fontSize: 13,
        color: COLORS.textLight,
        textAlign: 'center',
        paddingHorizontal: SPACING.xl,
        marginTop: 4,
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: SPACING.m,
        backgroundColor: '#fafafa',
        borderRadius: 12,
        paddingVertical: SPACING.m,
        paddingHorizontal: SPACING.xl,
    },
    statItem: {
        alignItems: 'center',
        paddingHorizontal: SPACING.l,
    },
    statDivider: {
        width: 1,
        height: 28,
        backgroundColor: '#e0e0e0',
    },
    statValue: {
        fontSize: 18,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: 2,
    },
    statLabel: {
        fontSize: 11,
        color: COLORS.textLight,
        fontWeight: '500',
    },
    // Menu
    menuSection: {
        paddingHorizontal: SPACING.m,
        marginTop: SPACING.l,
    },
    menuSectionTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.textLight,
        letterSpacing: 1.5,
        marginBottom: SPACING.s,
    },
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: SPACING.m,
        borderBottomWidth: 1,
        borderBottomColor: '#f5f5f5',
    },
    menuLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    menuRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    menuText: {
        fontSize: 14,
        fontWeight: '500',
        color: COLORS.text,
    },
    badge: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#E8A735',
    },
    // Logout
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginTop: SPACING.xl,
        marginHorizontal: SPACING.m,
        paddingVertical: SPACING.m,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E53935',
    },
    logoutText: {
        color: '#E53935',
        fontSize: 13,
        fontWeight: '700',
        letterSpacing: 1,
    },
});
