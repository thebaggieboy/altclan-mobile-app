import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
    Animated,
    Dimensions,
    Easing,
    Image,
    LayoutAnimation,
    Platform,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    UIManager,
    View,
} from "react-native";
import AIRecommendationsCard from "../components/AIRecommendationsCard";
import FlashDealsBar from "../components/FlashDealsBar";
import PersonalizedCarousel from "../components/PersonalizedCarousel";
import {
    DEFAULT_LETTER_SPACING,
    FONT_FAMILY,
    SPACING,
} from "../constants/theme";
import { useAuth } from "../context/AuthContext";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { width } = Dimensions.get("window");

export default function LandingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [showPreloader, setShowPreloader] = useState(true);
  const [activeTab, setActiveTab] = useState<"register" | "login">("register");

  // Animations
  const preloaderFade = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const contentTranslateY = useRef(new Animated.Value(40)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;
  const brandCardScale = useRef(new Animated.Value(0.9)).current;
  const customerCardScale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/(tabs)");
      return;
    }

    // Preloader animation sequence
    Animated.sequence([
      // 1. Logo appears with spring
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 40,
          friction: 7,
          useNativeDriver: true,
        }),
      ]),
      // 2. Hold
      Animated.delay(1200),
      // 3. Fade out preloader
      Animated.timing(preloaderFade, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start(() => {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setShowPreloader(false);

      // 4. Content slides in
      Animated.parallel([
        Animated.timing(contentOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(contentTranslateY, {
          toValue: 0,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(brandCardScale, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
          delay: 200,
        }),
        Animated.spring(customerCardScale, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
          delay: 350,
        }),
      ]).start();
    });
  }, [user, authLoading]);

  const handleTabSwitch = (tab: "register" | "login") => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setActiveTab(tab);
  };

  const handleBrandPress = () => {
    if (activeTab === "register") {
      router.push("/brand/register");
    } else {
      router.push("/brands/login");
    }
  };

  const handleCustomerPress = () => {
    if (activeTab === "register") {
      router.push("/(auth)/signup");
    } else {
      router.push("/(auth)/login");
    }
  };

  if (authLoading) return null;

  if (showPreloader) {
    return (
      <Animated.View style={[styles.preloader, { opacity: preloaderFade }]}>
        <Animated.View
          style={{ opacity: logoOpacity, transform: [{ scale: logoScale }] }}
        >
          <Text style={styles.preloaderLogo}>ALTCLAN</Text>
        </Animated.View>
      </Animated.View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Skip */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.skipButton}
            onPress={() => router.replace("/(tabs)")}
            activeOpacity={0.7}
          >
            <Text style={styles.skipText}>Skip</Text>
            <Ionicons name="arrow-forward" size={14} color="#666" />
          </TouchableOpacity>
        </View>

        <Animated.View
          style={[
            styles.mainContent,
            {
              opacity: contentOpacity,
              transform: [{ translateY: contentTranslateY }],
            },
          ]}
        >
          {/* Logo */}
          <View style={styles.logoSection}>
            <View style={styles.logoIcon}>
              <Ionicons name="shirt-outline" size={28} color="#fff" />
            </View>
            <Text style={styles.logoText}>ALTCLAN</Text>
          </View>

          {/* Welcome */}
          <Text style={styles.welcomeText}>Join the altclan family.</Text>
          <Text style={styles.subtitleText}>
            {activeTab === "register" ? "Sign up as a" : "Log in as a"}
          </Text>

          {/* Register / Login Toggle */}
          <View style={styles.tabBar}>
            <TouchableOpacity
              style={[styles.tab, activeTab === "register" && styles.tabActive]}
              onPress={() => handleTabSwitch("register")}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "register" && styles.tabTextActive,
                ]}
              >
                Register
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === "login" && styles.tabActive]}
              onPress={() => handleTabSwitch("login")}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === "login" && styles.tabTextActive,
                ]}
              >
                Login
              </Text>
            </TouchableOpacity>
          </View>

          {/* Brand & Customer Options */}
          <View style={styles.optionsRow}>
            <Animated.View style={{ transform: [{ scale: brandCardScale }] }}>
              <TouchableOpacity
                style={styles.optionCard}
                onPress={handleBrandPress}
                activeOpacity={0.85}
              >
                <Image
                  source={{
                    uri: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=400&q=80",
                  }}
                  style={styles.optionImage}
                />
                <View style={styles.optionOverlay}>
                  <Text style={styles.optionLabel}>Brand</Text>
                </View>
              </TouchableOpacity>
            </Animated.View>

            <Animated.View
              style={{ transform: [{ scale: customerCardScale }] }}
            >
              <TouchableOpacity
                style={styles.optionCard}
                onPress={handleCustomerPress}
                activeOpacity={0.85}
              >
                <Image
                  source={{
                    uri: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=400&q=80",
                  }}
                  style={styles.optionImage}
                />
                <View style={styles.optionOverlay}>
                  <Text style={styles.optionLabel}>Customer</Text>
                </View>
              </TouchableOpacity>
            </Animated.View>
          </View>

    
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const CARD_WIDTH = (width - SPACING.l * 2 - SPACING.m) / 2;

const styles = StyleSheet.create({
  preloader: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  preloaderLogo: {
    fontSize: 48,
    fontWeight: "900",
    color: "#fff",
    fontFamily: FONT_FAMILY,
    letterSpacing: DEFAULT_LETTER_SPACING,
    lineHeight: 48,
  },
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.l,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingTop: SPACING.m,
  },
  skipButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  skipText: {
    color: "#666",
    fontSize: 14,
    fontWeight: "500",
    fontFamily: FONT_FAMILY,
    letterSpacing: DEFAULT_LETTER_SPACING,
    lineHeight: 14,
  },
  mainContent: {
    flex: 1,
    justifyContent: "center",
    paddingBottom: 60,
  },
  logoSection: {
    alignItems: "center",
    marginBottom: SPACING.xl,
  },
  logoIcon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: "#1a1a1a",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.m,
    borderWidth: 1,
    borderColor: "#333",
  },
  logoText: {
    fontSize: 26,
    fontWeight: "900",
    color: "#fff",
    fontFamily: FONT_FAMILY,
    letterSpacing: DEFAULT_LETTER_SPACING,
    lineHeight: 26,
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
    textAlign: "center",
    marginBottom: 4,
    fontFamily: FONT_FAMILY,
    letterSpacing: DEFAULT_LETTER_SPACING,
    lineHeight: 22,
  },
  subtitleText: {
    fontSize: 15,
    color: "#888",
    textAlign: "center",
    marginBottom: SPACING.l,
    fontFamily: FONT_FAMILY,
    letterSpacing: DEFAULT_LETTER_SPACING,
    lineHeight: 15,
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#1a1a1a",
    borderRadius: 10,
    padding: 4,
    marginBottom: SPACING.xl,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: "#E8A735",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#666",
    fontFamily: FONT_FAMILY,
    letterSpacing: DEFAULT_LETTER_SPACING,
    lineHeight: 14,
  },
  tabTextActive: {
    color: "#000",
  },
  optionsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: SPACING.m,
  },
  optionCard: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.2,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#1a1a1a",
  },
  optionImage: {
    width: "100%",
    height: "100%",
  },
  optionOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 12,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
    fontFamily: FONT_FAMILY,
    letterSpacing: DEFAULT_LETTER_SPACING,
    lineHeight: 14,
  },
});
