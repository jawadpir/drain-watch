import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { HazardCard } from "@/components/HazardCard";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import { HazardReport, ReportStatus } from "@/lib/types";
import { getReports, getUser, createDefaultUser } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type FilterType = "all" | "pending" | "resolved";

export default function ReportsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();

  const [reports, setReports] = useState<HazardReport[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    try {
      let user = await getUser();
      if (!user) {
        user = await createDefaultUser();
      }
      setUserId(user.id);

      const allReports = await getReports();
      const userReports = allReports.filter(r => r.reporterId === user.id);
      setReports(userReports);
    } catch (error) {
      console.error("Error loading reports:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadReports();
    }, [loadReports])
  );

  const filteredReports = reports.filter((r) => {
    if (filter === "all") return true;
    if (filter === "pending") return r.status !== "resolved";
    return r.status === "resolved";
  });

  const handleReportPress = (report: HazardReport) => {
    navigation.navigate("ReportDetail", { reportId: report.id });
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIcon, { backgroundColor: theme.backgroundSecondary }]}>
        <Feather name="file-text" size={48} color={theme.textSecondary} />
      </View>
      <ThemedText type="h3" style={styles.emptyTitle}>
        No Reports Yet
      </ThemedText>
      <ThemedText type="body" style={[styles.emptyText, { color: theme.textSecondary }]}>
        Help keep your community safe by reporting uncovered manholes and open drains in your area.
      </ThemedText>
      <Pressable
        onPress={() => navigation.navigate("CreateReport")}
        style={[styles.emptyButton, { backgroundColor: Colors.light.primary }]}
      >
        <Feather name="plus" size={20} color="#FFF" />
        <ThemedText type="button" style={{ color: "#FFF", marginLeft: Spacing.sm }}>
          Create Report
        </ThemedText>
      </Pressable>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.filterTabs, { marginTop: headerHeight + Spacing.md }]}>
        <Pressable
          onPress={() => setFilter("all")}
          style={[
            styles.filterTab,
            { borderColor: filter === "all" ? Colors.light.primary : theme.border },
            filter === "all" && { backgroundColor: Colors.light.primaryLight },
          ]}
        >
          <ThemedText
            type="small"
            style={{ color: filter === "all" ? Colors.light.primary : theme.text, fontWeight: "600" }}
          >
            All ({reports.length})
          </ThemedText>
        </Pressable>
        <Pressable
          onPress={() => setFilter("pending")}
          style={[
            styles.filterTab,
            { borderColor: filter === "pending" ? Colors.light.warning : theme.border },
            filter === "pending" && { backgroundColor: Colors.light.warningLight },
          ]}
        >
          <ThemedText
            type="small"
            style={{ color: filter === "pending" ? Colors.light.warning : theme.text, fontWeight: "600" }}
          >
            Pending ({reports.filter((r) => r.status !== "resolved").length})
          </ThemedText>
        </Pressable>
        <Pressable
          onPress={() => setFilter("resolved")}
          style={[
            styles.filterTab,
            { borderColor: filter === "resolved" ? Colors.light.success : theme.border },
            filter === "resolved" && { backgroundColor: Colors.light.successLight },
          ]}
        >
          <ThemedText
            type="small"
            style={{ color: filter === "resolved" ? Colors.light.success : theme.text, fontWeight: "600" }}
          >
            Resolved ({reports.filter((r) => r.status === "resolved").length})
          </ThemedText>
        </Pressable>
      </View>

      <FlatList
        data={filteredReports}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <HazardCard report={item} onPress={() => handleReportPress(item)} />
        )}
        contentContainerStyle={{
          paddingHorizontal: Spacing.lg,
          paddingTop: Spacing.md,
          paddingBottom: tabBarHeight + Spacing.fabSize + Spacing.xl,
          flexGrow: 1,
        }}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  filterTabs: {
    flexDirection: "row",
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  filterTab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing["2xl"],
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  emptyTitle: {
    marginBottom: Spacing.sm,
    textAlign: "center",
  },
  emptyText: {
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
  },
});
