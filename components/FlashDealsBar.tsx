import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    FlatList,
    Image,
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

type Deal = {
  id: string | number;
  title?: string;
  image?: string;
  price?: number;
  ends_at?: string; // ISO
};

function formatCountdown(msLeft: number) {
  if (msLeft <= 0) return "00:00:00";
  const total = Math.floor(msLeft / 1000);
  const h = Math.floor(total / 3600)
    .toString()
    .padStart(2, "0");
  const m = Math.floor((total % 3600) / 60)
    .toString()
    .padStart(2, "0");
  const s = Math.floor(total % 60)
    .toString()
    .padStart(2, "0");
  return `${h}:${m}:${s}`;
}

export default function FlashDealsBar() {
  const router = useRouter();
  const [deals, setDeals] = useState<Deal[]>([]);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const cacheKey = "flash_deals_v1";
        // read cache first
        const cached = await cacheGet(cacheKey);
        if (cached && mounted) setDeals(cached);

        const response = await brandsApi.get("/flash-deals/", {
          params: { limit: 6 },
        });
        if (!mounted) return;
        const json = response.data;
        const list = Array.isArray(json) ? json : json.items || [];
        setDeals(list);
        await cacheSet(cacheKey, list, 60 * 5);
      } catch (e) {
        if (!mounted) return;
        setDeals([
          {
            id: "d1",
            title: "Flash: Vintage Tee",
            price: 3800,
            image:
              "https://images.unsplash.com/photo-1520975919897-0a9f1a2f5c2a",
            ends_at: new Date(Date.now() + 1000 * 60 * 30).toISOString(),
          },
          {
            id: "d2",
            title: "Flash: Sneaker X",
            price: 29900,
            image:
              "https://images.unsplash.com/photo-1519741494753-19d3b2c8a3b8",
            ends_at: new Date(Date.now() + 1000 * 60 * 60).toISOString(),
          },
        ]);
      }
    }

    load();

    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      mounted = false;
      clearInterval(t);
    };
  }, []);

  const render = ({ item }: { item: Deal }) => {
    const msLeft = item.ends_at ? new Date(item.ends_at).getTime() - now : 0;
    return (
      <TouchableOpacity
        style={styles.tile}
        onPress={() => router.push(`/product/${item.id}`)}
        activeOpacity={0.8}
      >
        {item.image ? (
          <Image source={{ uri: item.image }} style={styles.image} />
        ) : (
          <View style={[styles.image, { backgroundColor: "#222" }]} />
        )}
        <View style={styles.overlay}>
          <Text style={styles.title} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.price}>₦ {item.price?.toLocaleString()}</Text>
          <View style={styles.countdown}>
            <Text style={styles.countdownText}>{formatCountdown(msLeft)}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (!deals || deals.length === 0) return null;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.header}>Flash Deals</Text>
      <FlatList
        data={deals}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(d) => String(d.id)}
        renderItem={render}
        contentContainerStyle={{ paddingHorizontal: SPACING.m }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: SPACING.l,
  },
  header: {
    fontSize: FONT_SIZES.m,
    fontWeight: "700",
    color: "#fff",
    marginBottom: SPACING.s,
    fontFamily: FONT_FAMILY,
    letterSpacing: DEFAULT_LETTER_SPACING,
    lineHeight: FONT_SIZES.m,
    paddingLeft: 4,
  },
  tile: {
    width: 140,
    marginRight: SPACING.m,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#111",
  },
  image: {
    width: "100%",
    height: 120,
  },
  overlay: {
    padding: 8,
  },
  title: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
    fontFamily: FONT_FAMILY,
    letterSpacing: DEFAULT_LETTER_SPACING,
    lineHeight: 13,
  },
  price: {
    color: "#E8A735",
    fontWeight: "800",
    marginBottom: 6,
    fontFamily: FONT_FAMILY,
    letterSpacing: DEFAULT_LETTER_SPACING,
    lineHeight: 13,
  },
  countdown: {
    backgroundColor: "#00000050",
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  countdownText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: FONT_FAMILY,
    letterSpacing: DEFAULT_LETTER_SPACING,
    lineHeight: 12,
  },
});
