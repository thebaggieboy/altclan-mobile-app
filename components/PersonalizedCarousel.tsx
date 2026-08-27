import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Dimensions, FlatList, StyleSheet, Text, View } from "react-native";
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

const { width } = Dimensions.get("window");
const ITEM_WIDTH = Math.min(180, Math.floor(width * 0.44));

interface Product {
  id: number | string;
  name?: string;
  merchandise_name?: string;
  price?: number;
  images?: any;
  brand_name?: string;
}

export default function PersonalizedCarousel({
  title = "Recommended for you",
}: {
  title?: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const cacheKey = "personalized_feed_v1";
        const cached = await cacheGet(cacheKey);
        if (cached && mounted) setItems(cached);

        // Fetch latest from API host
        const response = await brandsApi.get("/personalized/", {
          params: { limit: 12 },
        });
        if (!mounted) return;
        const json = response.data;
        const list = Array.isArray(json) ? json : json.items || [];
        setItems(list);
        await cacheSet(cacheKey, list, 60 * 5);
        list.forEach((it: any) => trackEvent("impression", it.id));
      } catch (e) {
        // Fallback sample data when API not available
        if (!mounted) return;
        const fallback = [
          {
            id: "1",
            merchandise_name: "Vintage Tee",
            price: 4200,
            images: [
              "https://images.unsplash.com/photo-1520975919897-0a9f1a2f5c2a",
            ],
          },
          {
            id: "2",
            merchandise_name: "Street Jacket",
            price: 12800,
            images: [
              "https://images.unsplash.com/photo-1520975919897-0a9f1a2f5c2a",
            ],
          },
          {
            id: "3",
            merchandise_name: "Sneaker X",
            price: 35000,
            images: [
              "https://images.unsplash.com/photo-1519741494753-19d3b2c8a3b8",
            ],
          },
          {
            id: "4",
            merchandise_name: "Bucket Hat",
            price: 3200,
            images: [
              "https://images.unsplash.com/photo-1503342452485-86a9b7b7d8d6",
            ],
          },
        ];
        setItems(fallback);
        fallback.forEach((it) => trackEvent("impression", it.id));
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const renderItem = ({ item }: { item: Product }) => (
    <View style={{ width: ITEM_WIDTH, marginRight: SPACING.m }}>
      <ProductCard
        product={item}
        onPress={() => {
          trackEvent("click", item.id);
          router.push(`/product/${item.id}`);
        }}
        onAddToCart={() => {
          trackEvent("click", item.id, { action: "add_to_cart" });
          // optimistic UX: navigate to cart/add flow or call cart API
          router.push(`/cart?add=${item.id}`);
        }}
      />
    </View>
  );

  if (loading) {
    return (
      <View style={styles.wrapper}>
        <Text style={styles.title}>{title}</Text>
        <View style={{ flexDirection: "row" }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <View key={i} style={{ width: ITEM_WIDTH, marginRight: SPACING.m }}>
              <SkeletonLoader width={ITEM_WIDTH} height={ITEM_WIDTH + 80} />
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (!items || items.length === 0) return null;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>{title}</Text>
      <FlatList
        data={items}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(i) => String(i.id)}
        renderItem={renderItem}
        contentContainerStyle={{ paddingHorizontal: 4 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: SPACING.l,
  },
  title: {
    fontSize: FONT_SIZES.l,
    fontWeight: "700",
    marginBottom: SPACING.s,
    color: "#fff",
    paddingLeft: 4,
    fontFamily: FONT_FAMILY,
    letterSpacing: DEFAULT_LETTER_SPACING,
    lineHeight: FONT_SIZES.l,
  },
});
