import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import {
    DEFAULT_LETTER_SPACING,
    FONT_FAMILY,
    FONT_SIZES,
    SPACING,
} from "../constants/theme";
import { brandsApi } from "../services/api";
import { cacheGet, cacheSet } from "../utils/apiCache";
import { trackEvent } from "../utils/tracking";
import ProductCard from "./ProductCard";
import SkeletonLoader from "./SkeletonLoader";

type Rec = {
  id: string | number;
  merchandise_name?: string;
  images?: any;
  price?: number;
  reason?: string;
};

export default function AIRecommendationsCard() {
  const router = useRouter();
  const [items, setItems] = useState<Rec[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const cacheKey = "ai_recs_v1";
        const cached = await cacheGet(cacheKey);
        if (cached && mounted) setItems(cached);

        const response = await brandsApi.get("/ai-recommendations/", {
          params: { limit: 4 },
        });
        if (!mounted) return;
        const json = response.data;
        const list = Array.isArray(json) ? json : json.items || [];
        setItems(list);
        await cacheSet(cacheKey, list, 60 * 5);
        list.forEach((it: any) => trackEvent("impression", it.id));
      } catch (e) {
        if (!mounted) return;
        setItems([
          {
            id: "r1",
            merchandise_name: "Curated Tee",
            price: 4200,
            images: [
              "https://images.unsplash.com/photo-1520975919897-0a9f1a2f5c2a",
            ],
            reason: "Because you viewed streetwear",
          },
          {
            id: "r2",
            merchandise_name: "Statement Jacket",
            price: 15000,
            images: [
              "https://images.unsplash.com/photo-1520975919897-0a9f1a2f5c2a",
            ],
            reason: "Similar to a past purchase",
          },
        ]);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.wrapper}>
        <Text style={styles.header}>Recommended for you</Text>
        <View style={{ flexDirection: "row" }}>
          {Array.from({ length: 2 }).map((_, i) => (
            <View key={i} style={{ width: 160, marginRight: SPACING.m }}>
              <SkeletonLoader width={160} height={220} />
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (!items || items.length === 0) return null;

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerRow}>
        <Text style={styles.header}>AI Picks</Text>
        <TouchableOpacity
          onPress={() => {
            /* stub: refresh */
          }}
        >
          <Text style={styles.refresh}>Refresh</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => (
          <View style={{ width: 160, marginRight: SPACING.m }}>
            <ProductCard
              product={item}
              onPress={() => {
                trackEvent("click", item.id);
                router.push(`/product/${item.id}`);
              }}
              onAddToCart={() => {
                trackEvent("click", item.id, { action: "add_to_cart" });
                router.push(`/cart?add=${item.id}`);
              }}
            />
            {item.reason ? (
              <Text style={styles.reason}>{item.reason}</Text>
            ) : null}
          </View>
        )}
        contentContainerStyle={{ paddingHorizontal: SPACING.m }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: SPACING.l,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  header: {
    fontSize: FONT_SIZES.m,
    fontWeight: "700",
    color: "#fff",
    marginBottom: SPACING.s,
    fontFamily: FONT_FAMILY,
    letterSpacing: DEFAULT_LETTER_SPACING,
    lineHeight: FONT_SIZES.m,
  },
  refresh: {
    color: "#E8A735",
    fontWeight: "700",
    fontFamily: FONT_FAMILY,
  },
  reason: {
    color: "#888",
    fontSize: 12,
    marginTop: 6,
    fontFamily: FONT_FAMILY,
    letterSpacing: DEFAULT_LETTER_SPACING,
    lineHeight: 12,
    paddingHorizontal: 6,
  },
});
