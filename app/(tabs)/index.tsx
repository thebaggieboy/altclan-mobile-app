import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  Image,
  ImageBackground,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import ProductCard from '../../components/ProductCard';
import { Skeleton, ProductCardSkeleton } from '../../components/SkeletonLoader';
import { COLORS, SPACING } from '../../constants/theme';
import { brandsApi } from '../../services/api';
import { fetchBrands } from '../../services/brands';
import { getUnreadCount } from '../../services/notifications';
import { fetchProducts } from '../../services/products';
import { getProductPrice } from '../../utils/price';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [auctions, setAuctions] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      getUnreadCount().then(count => setUnreadCount(count || 0)).catch(() => {});
    }, [])
  );

  const loadData = async () => {
    try {
      // Use individual catch blocks so one failing endpoint doesn't block the rest
      const [productsResult, brandsResult, auctionsResult, notifResult] = await Promise.allSettled([
        fetchProducts().catch(() => []),
        fetchBrands().catch(() => []),
        brandsApi.get('/auctions/').then(r => r.data).catch(() => []),
        getUnreadCount().catch(() => 0),
      ]);

      const productsData = productsResult.status === 'fulfilled' ? productsResult.value : [];
      const brandsData = brandsResult.status === 'fulfilled' ? brandsResult.value : [];
      const auctionsData = auctionsResult.status === 'fulfilled' ? auctionsResult.value : [];
      const notifData = notifResult.status === 'fulfilled' ? notifResult.value : 0;

      setProducts(Array.isArray(productsData) ? productsData : []);
      setBrands(Array.isArray(brandsData) ? brandsData : []);
      setAuctions(Array.isArray(auctionsData) ? auctionsData : []);
      setUnreadCount(notifData || 0);
    } catch (error) {
      console.error('Failed to load data', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // ────────────────────────
  //  IMAGE UTILS (fixed)
  // ────────────────────────
  const getImageUrl = (item: any) => {
    // Priority 1: display_image (primary API field)
    if (item.display_image) return item.display_image.replace('http://', 'https://');
    // Priority 2: images array
    if (item.images) {
      if (Array.isArray(item.images) && item.images.length > 0) {
        const url = typeof item.images[0] === 'string' ? item.images[0] : (item.images[0]?.image_url || item.images[0]?.image || '');
        if (url) return url.replace('http://', 'https://');
      } else if (typeof item.images === 'string') {
        return item.images.replace('http://', 'https://');
      }
    }
    // Priority 3: other fields
    const fallback = item.image || item.image_url || item.thumbnail || '';
    if (fallback) return fallback.replace('http://', 'https://');
    return null;
  };

  const getBrandImage = (brand: any) => {
    if (!brand) return null;
    const url =
      brand.logo ||
      brand.brand_logo ||
      brand.avatar ||
      brand.image ||
      brand.profile?.logo ||
      brand.profile?.avatar ||
      brand.profile?.brand_logo ||
      brand.display_image ||
      '';
    if (!url || typeof url !== 'string') return null;
    return url.replace('http://', 'https://');
  };

  // ────────────────────────
  //  COMPUTED DATA
  // ────────────────────────

  // Most Viewed Brands — ranked by product count (proxy for visibility)
  const brandProductCounts = brands.map(brand => {
    const brandName = (brand.brand_name || brand.username || '').toLowerCase();
    const count = products.filter(p =>
      (p.brand_name || '').toLowerCase() === brandName ||
      p.user === brand.id
    ).length;
    return { ...brand, productCount: count, viewScore: count * 10 + (brand.followers_count || 0) };
  }).sort((a, b) => b.viewScore - a.viewScore);

  const mostViewedBrands = brandProductCounts.slice(0, 8);

  // Staff Picks — products with highest price (premium picks)
  const staffPicks = [...products]
    .filter(p => getImageUrl(p))
    .sort((a, b) => getProductPrice(b) - getProductPrice(a))
    .slice(0, 6);

  const heroProduct = products.find(p => getImageUrl(p));
  const newArrivals = products.filter(p => getImageUrl(p)).slice(0, 10);
  const trendingProducts = products.filter(p => getImageUrl(p)).slice(Math.max(0, products.length - 8));
  const featuredBrands = brands.slice(0, 6);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.logo}>ALTCLAN</Text>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: SPACING.m, paddingTop: SPACING.s }}>
          <Skeleton height={240} borderRadius={16} style={{ marginBottom: SPACING.l }} />
          <Skeleton width="40%" height={20} borderRadius={6} style={{ marginBottom: SPACING.m }} />
          <View style={{ flexDirection: 'row', gap: 14, marginBottom: SPACING.l }}>
            <ProductCardSkeleton style={{ width: 160 }} />
            <ProductCardSkeleton style={{ width: 160 }} />
          </View>
          <Skeleton width="45%" height={20} borderRadius={6} style={{ marginBottom: SPACING.m }} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <ProductCardSkeleton style={{ width: '48%' }} />
            <ProductCardSkeleton style={{ width: '48%' }} />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ═══════ HEADER ═══════ */}
      <View style={styles.header}>
        <Text style={styles.logo}>ALTCLAN</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity onPress={() => router.push('/cart')} style={{ marginRight: 16 }}>
            <Ionicons name="bag-outline" size={22} color={COLORS.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/notifications')} style={{ position: 'relative' }}>
            <Ionicons name={unreadCount > 0 ? "notifications" : "notifications-outline"} size={22} color={unreadCount > 0 ? COLORS.primary || "#000" : COLORS.text} />
            {unreadCount > 0 && (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Animated.View style={{ opacity: fadeAnim }}>
          {/* ═══════ HERO BANNER ═══════ */}
          {heroProduct && (
            <TouchableOpacity
              style={styles.heroSection}
              activeOpacity={0.9}
              onPress={() => router.push(`/${heroProduct.id}`)}
            >
              <ImageBackground
                source={{ uri: getImageUrl(heroProduct)! }}
                style={styles.heroImage}
                resizeMode="cover"
              >
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.7)']}
                  style={styles.heroGradient}
                >
                  <View style={styles.heroBadge}>
                    <Text style={styles.heroBadgeText}>TRENDING NOW</Text>
                  </View>
                  <Text style={styles.heroTitle}>
                    {heroProduct.merchandise_name || heroProduct.name || 'NEW COLLECTION'}
                  </Text>
                  <Text style={styles.heroSubtitle}>
                    {heroProduct.brand_name || 'Discover the latest drops'}
                  </Text>
                  <View style={styles.heroButton}>
                    <Text style={styles.heroButtonText}>SHOP NOW</Text>
                  </View>
                </LinearGradient>
              </ImageBackground>
            </TouchableOpacity>
          )}

          {/* ═══════ NEW IN ═══════ */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeader}>New In</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/products')}>
                <Text style={styles.seeAll}>See All →</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              horizontal
              data={newArrivals}
              renderItem={({ item }) => (
                <View style={styles.horizontalCard}>
                  <ProductCard product={item} onPress={() => router.push(`/${item.id}`)} />
                </View>
              )}
              keyExtractor={(item) => `new-${item.id}`}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            />
          </View>

          {/* ═══════ MOST VIEWED BRANDS — new section ═══════ */}
          {mostViewedBrands.length > 0 && (
            <View style={styles.mvbSection}>
              <View style={[styles.sectionHeaderRow, { paddingHorizontal: SPACING.m }]}>
                <View>
                  <Text style={styles.sectionHeader}>Most Viewed</Text>
                  <Text style={styles.sectionSubheader}>Brands everyone's checking out</Text>
                </View>
                <TouchableOpacity onPress={() => router.push('/(tabs)/brands')}>
                  <Text style={styles.seeAll}>View All →</Text>
                </TouchableOpacity>
              </View>
              <FlatList
                horizontal
                data={mostViewedBrands}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: SPACING.m, gap: 14 }}
                renderItem={({ item, index }) => (
                  <TouchableOpacity
                    style={styles.mvbCard}
                    onPress={() => router.push(`/brands/${item.id}`)}
                    activeOpacity={0.85}
                  >
                    {/* Rank badge */}
                    <View style={styles.mvbRank}>
                      <Text style={styles.mvbRankText}>{index + 1}</Text>
                    </View>
                    {/* Brand image */}
                    <View style={styles.mvbImageContainer}>
                      {getBrandImage(item) ? (
                        <Image source={{ uri: getBrandImage(item)! }} style={styles.mvbImage} resizeMode="contain" />
                      ) : (
                        <View style={[styles.mvbImage, styles.mvbImageFallback]}>
                          <Text style={styles.mvbInitial}>{(item.brand_name || item.name || item.username || 'B')[0].toUpperCase()}</Text>
                        </View>
                      )}
                    </View>
                    {/* Brand info */}
                    <View style={styles.mvbInfo}>
                      <Text style={styles.mvbName} numberOfLines={1}>{item.brand_name || item.username}</Text>
                      <View style={styles.mvbStats}>
                        <Ionicons name="cube-outline" size={11} color="#999" />
                        <Text style={styles.mvbStatText}>{item.productCount} products</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                )}
                keyExtractor={(item) => `mvb-${item.id}`}
              />
            </View>
          )}

          {/* ═══════ SHOP THE LOOK ═══════ */}
          {products.length >= 2 && getImageUrl(products[0]) && getImageUrl(products[1]) && (
            <View style={styles.shopTheLookSection}>
              <Text style={[styles.sectionHeader, { paddingHorizontal: SPACING.m }]}>Shop the Look</Text>
              <View style={styles.dualBanner}>
                <TouchableOpacity
                  style={styles.dualBannerCard}
                  onPress={() => router.push(`/${products[0].id}`)}
                  activeOpacity={0.9}
                >
                  <Image source={{ uri: getImageUrl(products[0])! }} style={styles.dualBannerImage} />
                  <LinearGradient colors={['transparent', 'rgba(0,0,0,0.65)']} style={styles.dualBannerOverlay}>
                    <Text style={styles.dualBannerText}>
                      {products[0].brand_name || 'STREETWEAR'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.dualBannerCard}
                  onPress={() => router.push(`/${products[1].id}`)}
                  activeOpacity={0.9}
                >
                  <Image source={{ uri: getImageUrl(products[1])! }} style={styles.dualBannerImage} />
                  <LinearGradient colors={['transparent', 'rgba(0,0,0,0.65)']} style={styles.dualBannerOverlay}>
                    <Text style={styles.dualBannerText}>
                      {products[1].brand_name || 'ESSENTIALS'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* ═══════ FEATURED BRANDS ═══════ */}
          {featuredBrands.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionHeader}>Featured Brands</Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/brands')}>
                  <Text style={styles.seeAll}>View All →</Text>
                </TouchableOpacity>
              </View>
              <FlatList
                horizontal
                data={featuredBrands}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.brandChip}
                    onPress={() => router.push(`/brands/${item.id}`)}
                    activeOpacity={0.85}
                  >
                    <View style={styles.brandChipLogo}>
                      {getBrandImage(item) ? (
                        <Image source={{ uri: getBrandImage(item)! }} style={styles.brandChipImage} />
                      ) : (
                        <Text style={styles.brandChipInitial}>
                          {(item.brand_name || item.username || 'B')[0].toUpperCase()}
                        </Text>
                      )}
                    </View>
                    <Text style={styles.brandChipName} numberOfLines={1}>
                      {item.brand_name || item.username}
                    </Text>
                  </TouchableOpacity>
                )}
                keyExtractor={(item) => `brand-${item.id}`}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
              />
            </View>
          )}

          {/* ═══════ STAFF PICKS — curated collection ═══════ */}
          {staffPicks.length > 0 && (
            <View style={styles.staffSection}>
              <View style={styles.staffHeader}>
                <View style={styles.staffBadge}>
                  <Ionicons name="star" size={12} color="#E8A735" />
                  <Text style={styles.staffBadgeText}>CURATED</Text>
                </View>
                <Text style={styles.staffTitle}>Staff Picks</Text>
                <Text style={styles.staffSubtitle}>Hand-picked by our style team</Text>
              </View>
              <View style={styles.staffGrid}>
                {/* Large featured card */}
                <TouchableOpacity
                  style={styles.staffLargeCard}
                  onPress={() => router.push(`/${staffPicks[0].id}`)}
                  activeOpacity={0.9}
                >
                  <Image source={{ uri: getImageUrl(staffPicks[0])! }} style={styles.staffLargeImage} resizeMode="cover" />
                  <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.staffOverlay}>
                    <View style={styles.staffPickBadge}>
                      <Text style={styles.staffPickBadgeText}>#1 PICK</Text>
                    </View>
                    <Text style={styles.staffCardBrand}>{staffPicks[0].brand_name || ''}</Text>
                    <Text style={styles.staffCardName} numberOfLines={2}>
                      {staffPicks[0].merchandise_name || staffPicks[0].name}
                    </Text>
                    <Text style={styles.staffCardPrice}>₦{getProductPrice(staffPicks[0]).toLocaleString()}</Text>
                  </LinearGradient>
                </TouchableOpacity>

                {/* Side stack of smaller cards */}
                <View style={styles.staffSideStack}>
                  {staffPicks.slice(1, 3).map((item, index) => (
                    <TouchableOpacity
                      key={item.id}
                      style={styles.staffSmallCard}
                      onPress={() => router.push(`/${item.id}`)}
                      activeOpacity={0.9}
                    >
                      <Image source={{ uri: getImageUrl(item)! }} style={styles.staffSmallImage} resizeMode="cover" />
                      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.75)']} style={styles.staffOverlay}>
                        <Text style={styles.staffSmallName} numberOfLines={1}>
                          {item.merchandise_name || item.name}
                        </Text>
                        <Text style={styles.staffSmallPrice}>₦{getProductPrice(item).toLocaleString()}</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Bottom row of remaining picks */}
              {staffPicks.length > 3 && (
                <FlatList
                  horizontal
                  data={staffPicks.slice(3)}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: SPACING.m, gap: 12, marginTop: 12 }}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.staffBottomCard}
                      onPress={() => router.push(`/${item.id}`)}
                      activeOpacity={0.9}
                    >
                      <Image source={{ uri: getImageUrl(item)! }} style={styles.staffBottomImage} resizeMode="cover" />
                      <View style={styles.staffBottomInfo}>
                        <Text style={styles.staffBottomLabel}>{item.brand_name || ''}</Text>
                        <Text style={styles.staffBottomName} numberOfLines={1}>{item.merchandise_name || item.name}</Text>
                        <Text style={styles.staffBottomPrice}>₦{getProductPrice(item).toLocaleString()}</Text>
                      </View>
                    </TouchableOpacity>
                  )}
                  keyExtractor={(item) => `pick-${item.id}`}
                />
              )}
            </View>
          )}

          {/* ═══════ TRENDING ═══════ */}
          {trendingProducts.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionHeader}>Trending</Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/products')}>
                  <Text style={styles.seeAll}>See All →</Text>
                </TouchableOpacity>
              </View>
              <FlatList
                horizontal
                data={trendingProducts}
                renderItem={({ item }) => (
                  <View style={styles.horizontalCard}>
                    <ProductCard product={item} onPress={() => router.push(`/${item.id}`)} />
                  </View>
                )}
                keyExtractor={(item) => `trend-${item.id}`}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
              />
            </View>
          )}

          {/* ═══════ EDITORIAL / SPOTLIGHT ═══════ */}
          {brands.length > 0 && (
            <TouchableOpacity
              style={styles.editorialSection}
              activeOpacity={0.9}
              onPress={() => router.push(`/brands/${brands[0].id}`)}
            >
              <View style={styles.editorialCard}>
                {getBrandImage(brands[0]) ? (
                  <ImageBackground
                    source={{ uri: getBrandImage(brands[0])! }}
                    style={styles.editorialImage}
                    resizeMode="cover"
                  >
                    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.75)']} style={styles.editorialGradient}>
                      <Text style={styles.editorialLabel}>SPOTLIGHT</Text>
                      <Text style={styles.editorialTitle}>
                        {brands[0].brand_name || brands[0].username}
                      </Text>
                      <Text style={styles.editorialSub}>Explore collection →</Text>
                    </LinearGradient>
                  </ImageBackground>
                ) : (
                  <View style={[styles.editorialImage, { backgroundColor: '#1a1a1a', justifyContent: 'center', alignItems: 'center' }]}>
                    <Text style={styles.editorialTitle}>
                      {brands[0].brand_name || brands[0].username}
                    </Text>
                    <Text style={styles.editorialSub}>Explore collection →</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          )}

          {/* ═══════ AUCTIONS ═══════ */}
          {auctions.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <View>
                  <Text style={styles.sectionHeader}>Auctions</Text>
                  <Text style={styles.sectionSubheader}>Bid on exclusive items</Text>
                </View>
              </View>
              <FlatList
                horizontal
                data={auctions.slice(0, 10)}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
                renderItem={({ item }) => {
                  const auctionImg = item.display_image || item.image || item.images?.[0] || null;
                  return (
                    <TouchableOpacity
                      style={styles.auctionCard}
                      activeOpacity={0.9}
                    >
                      {auctionImg ? (
                        <Image source={{ uri: auctionImg.replace('http://', 'https://') }} style={styles.auctionImage} resizeMode="cover" />
                      ) : (
                        <View style={[styles.auctionImage, { backgroundColor: '#1a1a1a', justifyContent: 'center', alignItems: 'center' }]}>
                          <Ionicons name="hammer-outline" size={32} color="#555" />
                        </View>
                      )}
                      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.85)']} style={styles.auctionOverlay}>
                        <View style={styles.auctionLiveBadge}>
                          <View style={styles.auctionDot} />
                          <Text style={styles.auctionLiveText}>LIVE</Text>
                        </View>
                        <Text style={styles.auctionName} numberOfLines={1}>
                          {item.merchandise_name || item.name || 'Auction Item'}
                        </Text>
                        <View style={styles.auctionPriceRow}>
                          <Text style={styles.auctionPrice}>₦{Number(item.starting_price || item.price || 0).toLocaleString()}</Text>
                          <Text style={styles.auctionBids}>{item.bids_count || 0} bids</Text>
                        </View>
                      </LinearGradient>
                    </TouchableOpacity>
                  );
                }}
                keyExtractor={(item) => `auction-${item.id}`}
              />
            </View>
          )}

          <View style={{ height: 40 }} />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // ── Header ──
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.m, paddingVertical: SPACING.m, backgroundColor: COLORS.background,
  },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  logo: { fontSize: 22, fontWeight: '900', color: COLORS.text, letterSpacing: 3 },
  notifBadge: {
    position: 'absolute', top: -5, right: -6,
    backgroundColor: '#D32F2F', borderRadius: 8, minWidth: 16, height: 16,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3,
  },
  notifBadgeText: { color: '#fff', fontSize: 9, fontWeight: '800' },

  // ── Generic section ──
  section: { marginBottom: SPACING.xl, paddingLeft: SPACING.m },
  sectionHeaderRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingRight: SPACING.m, marginBottom: SPACING.m,
  },
  sectionHeader: { fontSize: 18, fontWeight: '800', color: COLORS.text, letterSpacing: 0.3 },
  sectionSubheader: { fontSize: 12, color: '#999', marginTop: 2 },
  seeAll: { fontSize: 13, fontWeight: '600', color: COLORS.textLight },
  horizontalList: { paddingRight: SPACING.m },
  horizontalCard: { width: 160, marginRight: SPACING.m },

  // ── Hero ──
  heroSection: { height: 480, marginBottom: SPACING.xl },
  heroImage: { width: '100%', height: '100%' },
  heroGradient: { flex: 1, justifyContent: 'flex-end', padding: SPACING.l, paddingBottom: 32 },
  heroBadge: {
    backgroundColor: '#E8A735', paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: 4, alignSelf: 'flex-start', marginBottom: SPACING.s,
  },
  heroBadgeText: { color: '#000', fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  heroTitle: { color: '#fff', fontSize: 28, fontWeight: '900', marginBottom: 4, textTransform: 'uppercase', lineHeight: 32 },
  heroSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: '500', marginBottom: SPACING.m },
  heroButton: { backgroundColor: '#fff', paddingHorizontal: 28, paddingVertical: 12, borderRadius: 30, alignSelf: 'flex-start' },
  heroButtonText: { color: '#000', fontWeight: '800', fontSize: 13, letterSpacing: 1 },

  // ── Most Viewed Brands ──
  mvbSection: { marginBottom: SPACING.xl },
  mvbCard: {
    width: 140, borderRadius: 14, overflow: 'hidden', backgroundColor: '#fafafa',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08,
    shadowRadius: 12, elevation: 4,
  },
  mvbRank: {
    position: 'absolute', top: 8, left: 8, zIndex: 10,
    width: 24, height: 24, borderRadius: 12, backgroundColor: '#000',
    justifyContent: 'center', alignItems: 'center',
  },
  mvbRankText: { color: '#fff', fontSize: 11, fontWeight: '900' },
  mvbImageContainer: { width: '100%', height: 140, overflow: 'hidden' },
  mvbImage: { width: '100%', height: '100%' },
  mvbImageFallback: { backgroundColor: '#e0e0e0', justifyContent: 'center', alignItems: 'center' },
  mvbInitial: { fontSize: 36, fontWeight: '900', color: '#bbb' },
  mvbGradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 50 },
  mvbInfo: { padding: 10 },
  mvbName: { fontSize: 13, fontWeight: '800', color: '#000', marginBottom: 3 },
  mvbStats: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  mvbStatText: { fontSize: 11, color: '#999', fontWeight: '600' },

  // ── Shop the Look ──
  shopTheLookSection: { marginBottom: SPACING.xl },
  dualBanner: { flexDirection: 'row', paddingHorizontal: SPACING.m, gap: SPACING.s, marginTop: SPACING.m },
  dualBannerCard: { flex: 1, height: 220, borderRadius: 12, overflow: 'hidden', backgroundColor: '#f0f0f0' },
  dualBannerImage: { width: '100%', height: '100%' },
  dualBannerOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: SPACING.m },
  dualBannerText: { color: '#fff', fontSize: 16, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },

  // ── Brand Chips ──
  brandChip: { alignItems: 'center', marginRight: SPACING.l, width: 72 },
  brandChipLogo: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: '#f0f0f0',
    justifyContent: 'center', alignItems: 'center', overflow: 'hidden', marginBottom: 6,
    borderWidth: 1.5, borderColor: '#e0e0e0',
  },
  brandChipImage: { width: '100%', height: '100%' },
  brandChipInitial: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  brandChipName: { fontSize: 11, fontWeight: '600', color: COLORS.text, textAlign: 'center' },

  // ── Staff Picks ──
  staffSection: { marginBottom: SPACING.xl },
  staffHeader: { paddingHorizontal: SPACING.m, marginBottom: SPACING.m },
  staffBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#FFF8E7', paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 12, alignSelf: 'flex-start', marginBottom: 6,
  },
  staffBadgeText: { fontSize: 10, fontWeight: '800', color: '#C48B00', letterSpacing: 1.5 },
  staffTitle: { fontSize: 22, fontWeight: '900', color: '#000', letterSpacing: 0.3 },
  staffSubtitle: { fontSize: 13, color: '#999', marginTop: 2 },
  staffGrid: { flexDirection: 'row', paddingHorizontal: SPACING.m, gap: 8 },
  staffLargeCard: {
    flex: 3, height: 300, borderRadius: 14, overflow: 'hidden',
  },
  staffLargeImage: { width: '100%', height: '100%' },
  staffOverlay: {
    ...StyleSheet.absoluteFillObject, justifyContent: 'flex-end', padding: 14,
  },
  staffPickBadge: {
    backgroundColor: '#E8A735', paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 4, alignSelf: 'flex-start', marginBottom: 8,
  },
  staffPickBadgeText: { color: '#000', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  staffCardBrand: { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  staffCardName: { color: '#fff', fontSize: 16, fontWeight: '800', marginTop: 2 },
  staffCardPrice: { color: '#fff', fontSize: 15, fontWeight: '700', marginTop: 4 },
  staffSideStack: { flex: 2, gap: 8 },
  staffSmallCard: { flex: 1, borderRadius: 12, overflow: 'hidden' },
  staffSmallImage: { width: '100%', height: '100%' },
  staffSmallName: { color: '#fff', fontSize: 12, fontWeight: '700' },
  staffSmallPrice: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: '600', marginTop: 2 },
  staffBottomCard: {
    width: 200, height: 100, borderRadius: 12, overflow: 'hidden', flexDirection: 'row', backgroundColor: '#f8f8f8',
  },
  staffBottomImage: { width: 100, height: '100%' },
  staffBottomInfo: { flex: 1, padding: 10, justifyContent: 'center' },
  staffBottomLabel: { fontSize: 10, fontWeight: '700', color: '#aaa', letterSpacing: 0.8, textTransform: 'uppercase' },
  staffBottomName: { fontSize: 13, fontWeight: '700', color: '#000', marginTop: 2 },
  staffBottomPrice: { fontSize: 13, fontWeight: '800', color: '#000', marginTop: 4 },

  // ── Editorial ──
  editorialSection: { marginHorizontal: SPACING.m, marginBottom: SPACING.xl },
  editorialCard: { height: 300, borderRadius: 16, overflow: 'hidden' },
  editorialImage: { width: '100%', height: '100%' },
  editorialGradient: { flex: 1, justifyContent: 'flex-end', padding: SPACING.l },
  editorialLabel: { color: '#E8A735', fontSize: 11, fontWeight: '800', letterSpacing: 2, marginBottom: 4 },
  editorialTitle: { color: '#fff', fontSize: 24, fontWeight: '900', textTransform: 'uppercase', marginBottom: 4 },
  editorialSub: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '500' },

  // ── Auctions ──
  auctionCard: {
    width: 200, height: 240, borderRadius: 14, overflow: 'hidden',
    marginRight: 14, backgroundColor: '#111',
  },
  auctionImage: { width: '100%', height: '100%' },
  auctionOverlay: {
    ...StyleSheet.absoluteFillObject, justifyContent: 'flex-end', padding: 14,
  },
  auctionLiveBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(211,47,47,0.85)', paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 4, alignSelf: 'flex-start', marginBottom: 8,
  },
  auctionDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  auctionLiveText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  auctionName: { color: '#fff', fontSize: 15, fontWeight: '800', marginBottom: 4 },
  auctionPriceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  auctionPrice: { color: '#E8A735', fontSize: 15, fontWeight: '800' },
  auctionBids: { color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: '600' },
});
