import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import {
    COLORS,
    DEFAULT_LETTER_SPACING,
    FONT_FAMILY,
    SPACING,
} from "../../constants/theme";
import { useAuth } from "../../context/AuthContext";
import { brandsApi } from "../../services/api";

type Customer = {
  id: number | string;
  full_name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  location?: string;
  status?: string;
  orders?: string[];
  total_amount_spent?: string[];
  last_order?: string;
};

const numericTotal = (values?: string[]) =>
  (values || []).reduce((total, value) => total + Number(value || 0), 0);

export default function BrandCustomersScreen() {
  const router = useRouter();
  const { user, userType, isInitializing } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCustomers = async () => {
    if (!user?.id || userType !== "brand") {
      setCustomers([]);
      setLoading(false);
      return;
    }
    try {
      const response = await brandsApi.get("/customers/", {
        params: { brand: user.id, brand_name: user.brand_name },
      });
      const data = response.data;
      setCustomers(Array.isArray(data) ? data : data.results || []);
    } catch (error) {
      console.error("Failed to load customers", error);
      setCustomers([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!isInitializing) loadCustomers();
  }, [isInitializing, userType, user?.id]);

  const totalOrders = customers.reduce(
    (total, customer) => total + (customer.orders?.length || 0),
    0,
  );
  const totalRevenue = customers.reduce(
    (total, customer) => total + numericTotal(customer.total_amount_spent),
    0,
  );
  const activeCustomers = customers.filter(
    (customer) => customer.status?.toLowerCase() !== "inactive",
  ).length;

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Customers</Text>
        <View style={{ width: 24 }} />
      </View>
      <FlatList
        data={customers}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadCustomers();
            }}
          />
        }
        ListHeaderComponent={
          <View>
            <View style={styles.metricsRow}>
              <Metric label="Customers" value={customers.length} />
              <Metric label="Active" value={activeCustomers} />
              <Metric label="Orders" value={totalOrders} />
            </View>
            <View style={styles.revenueCard}>
              <Text style={styles.muted}>CUSTOMER VALUE</Text>
              <Text style={styles.revenue}>
                ₦{totalRevenue.toLocaleString()}
              </Text>
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const name =
            item.full_name ||
            `${item.first_name || ""} ${item.last_name || ""}`.trim() ||
            "Customer";
          return (
            <View style={styles.customerCard}>
              <View style={styles.initial}>
                <Text style={styles.initialText}>{name[0].toUpperCase()}</Text>
              </View>
              <View style={styles.customerInfo}>
                <Text style={styles.name}>{name}</Text>
                <Text style={styles.email}>{item.email || "No email"}</Text>
                <Text style={styles.meta}>
                  {item.location || "Location unavailable"} ·{" "}
                  {item.orders?.length || 0} orders
                </Text>
              </View>
              <Text style={styles.customerValue}>
                ₦{numericTotal(item.total_amount_spent).toLocaleString()}
              </Text>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={52} color="#ccc" />
            <Text style={styles.emptyText}>No customers found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: SPACING.m,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  headerTitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    lineHeight: 18,
    letterSpacing: DEFAULT_LETTER_SPACING,
    fontWeight: "700",
  },
  list: { padding: SPACING.m },
  metricsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: SPACING.m,
  },
  metric: {
    width: "31%",
    padding: SPACING.s,
    backgroundColor: "#f7f7f7",
    borderRadius: 10,
  },
  metricValue: {
    fontFamily: FONT_FAMILY,
    fontSize: 20,
    lineHeight: 20,
    letterSpacing: DEFAULT_LETTER_SPACING,
    fontWeight: "800",
  },
  metricLabel: {
    fontFamily: FONT_FAMILY,
    fontSize: 11,
    lineHeight: 11,
    letterSpacing: DEFAULT_LETTER_SPACING,
    color: "#777",
    marginTop: 5,
  },
  revenueCard: {
    backgroundColor: "#000",
    padding: SPACING.m,
    borderRadius: 12,
    marginBottom: SPACING.l,
  },
  muted: {
    color: "#aaa",
    fontFamily: FONT_FAMILY,
    fontSize: 11,
    lineHeight: 11,
    letterSpacing: DEFAULT_LETTER_SPACING,
  },
  revenue: {
    color: "#fff",
    fontFamily: FONT_FAMILY,
    fontSize: 26,
    lineHeight: 26,
    letterSpacing: DEFAULT_LETTER_SPACING,
    fontWeight: "800",
    marginTop: 8,
  },
  customerCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: SPACING.m,
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    marginBottom: SPACING.s,
  },
  initial: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#E8A735",
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.s,
  },
  initialText: { fontSize: 18, fontWeight: "800" },
  customerInfo: { flex: 1 },
  name: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    lineHeight: 14,
    letterSpacing: DEFAULT_LETTER_SPACING,
    fontWeight: "700",
  },
  email: {
    color: "#666",
    fontFamily: FONT_FAMILY,
    fontSize: 11,
    lineHeight: 11,
    letterSpacing: DEFAULT_LETTER_SPACING,
    marginTop: 4,
  },
  meta: { color: "#999", fontSize: 10, marginTop: 5 },
  customerValue: {
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    lineHeight: 12,
    letterSpacing: DEFAULT_LETTER_SPACING,
    fontWeight: "700",
  },
  empty: { alignItems: "center", paddingTop: 70 },
  emptyText: {
    color: "#999",
    marginTop: SPACING.m,
    fontFamily: FONT_FAMILY,
    letterSpacing: DEFAULT_LETTER_SPACING,
  },
});
