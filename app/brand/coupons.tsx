import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, DEFAULT_LETTER_SPACING, FONT_FAMILY, SPACING } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { brandsApi } from '../../services/api';

type Coupon = { id: number | string; code?: string; name?: string; description?: string; type?: string; amount?: number; status?: string; usage_limit?: number; usage_limit_per_user?: number; start_date?: string; end_date?: string };

export default function BrandCouponsScreen() {
  const router = useRouter();
  const { user, userType, isInitializing } = useAuth();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCoupons = async () => {
    if (!user?.id || userType !== 'brand') { setCoupons([]); setLoading(false); return; }
    try {
      const response = await brandsApi.get('/coupons/', { params: { brand: user.id } });
      const data = response.data;
      setCoupons(Array.isArray(data) ? data : data.results || []);
    } catch (error) { console.error('Failed to load coupons', error); setCoupons([]); }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { if (!isInitializing) loadCoupons(); }, [isInitializing, userType, user?.id]);

  const now = Date.now();
  const active = coupons.filter((coupon) => coupon.status?.toLowerCase() === 'active' && (!coupon.end_date || new Date(coupon.end_date).getTime() >= now)).length;
  const expired = coupons.length - active;

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#000" /></View>;
  return <SafeAreaView style={styles.container}>
    <View style={styles.header}><TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={COLORS.text} /></TouchableOpacity><Text style={styles.headerTitle}>Coupons</Text><View style={{ width: 24 }} /></View>
    <FlatList
      data={coupons}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadCoupons(); }} />}
      ListHeaderComponent={<View style={styles.metricsRow}><Metric label="Total" value={coupons.length} /><Metric label="Active" value={active} /><Metric label="Expired" value={expired} /></View>}
      renderItem={({ item }) => {
        const isActive = item.status?.toLowerCase() === 'active' && (!item.end_date || new Date(item.end_date).getTime() >= now);
        return <View style={styles.card}><View style={styles.icon}><Ionicons name="pricetag-outline" size={22} color="#E8A735" /></View><View style={styles.info}><Text style={styles.code}>{item.code || 'Coupon'}</Text><Text style={styles.name}>{item.name || item.description || 'Discount offer'}</Text><Text style={styles.meta}>{item.type || 'Discount'} · {item.amount ?? 0} · Limit {item.usage_limit || 'Unlimited'}</Text>{item.end_date && <Text style={styles.date}>Ends {new Date(item.end_date).toLocaleDateString()}</Text>}</View><View style={[styles.status, { backgroundColor: isActive ? '#E8F7EE' : '#F2F2F2' }]}><Text style={{ color: isActive ? '#16803C' : '#777', fontSize: 10, fontWeight: '700' }}>{isActive ? 'ACTIVE' : 'EXPIRED'}</Text></View></View>;
      }}
      ListEmptyComponent={<View style={styles.empty}><Ionicons name="pricetags-outline" size={52} color="#ccc" /><Text style={styles.emptyText}>No coupons found</Text></View>}
    />
  </SafeAreaView>;
}

function Metric({ label, value }: { label: string; value: number }) { return <View style={styles.metric}><Text style={styles.metricValue}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></View>; }

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: COLORS.background }, center: { flex: 1, justifyContent: 'center', alignItems: 'center' }, header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.m, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' }, headerTitle: { fontFamily: FONT_FAMILY, fontSize: 18, lineHeight: 18, letterSpacing: DEFAULT_LETTER_SPACING, fontWeight: '700' }, list: { padding: SPACING.m }, metricsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.l }, metric: { width: '31%', padding: SPACING.s, backgroundColor: '#f7f7f7', borderRadius: 10 }, metricValue: { fontFamily: FONT_FAMILY, fontSize: 20, lineHeight: 20, letterSpacing: DEFAULT_LETTER_SPACING, fontWeight: '800' }, metricLabel: { fontFamily: FONT_FAMILY, fontSize: 11, lineHeight: 11, letterSpacing: DEFAULT_LETTER_SPACING, color: '#777' }, card: { flexDirection: 'row', alignItems: 'center', padding: SPACING.m, borderWidth: 1, borderColor: '#eee', borderRadius: 12, marginBottom: SPACING.s }, icon: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFF6E4', justifyContent: 'center', alignItems: 'center', marginRight: SPACING.s }, info: { flex: 1 }, code: { fontFamily: FONT_FAMILY, fontSize: 15, lineHeight: 15, letterSpacing: DEFAULT_LETTER_SPACING, fontWeight: '800' }, name: { fontFamily: FONT_FAMILY, fontSize: 12, lineHeight: 12, letterSpacing: DEFAULT_LETTER_SPACING, color: '#555', marginTop: 5 }, meta: { color: '#777', fontSize: 10, marginTop: 6 }, date: { color: '#999', fontSize: 10, marginTop: 4 }, status: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: 6 }, empty: { alignItems: 'center', paddingTop: 70 }, emptyText: { color: '#999', marginTop: SPACING.m, fontFamily: FONT_FAMILY, letterSpacing: DEFAULT_LETTER_SPACING } });