import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { AlertCard } from "@/components/AlertCard";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";
import { Alert, HazardReport } from "@/lib/types";
import { getReports, markAlertRead } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

function generateAlertsFromReports(reports: HazardReport[]): Alert[] {
  const alerts: Alert[] = [];
  
  const activeReports = reports.filter(r => r.status !== "resolved");
  activeReports.slice(0, 5).forEach((report, index) => {
    alerts.push({
      id: `proximity-${report.id}`,
      reportId: report.id,
      type: "proximity",
      message: `${report.type === "manhole" ? "Uncovered manhole" : "Open drain"} reported near ${report.address}`,
      distance: Math.floor(Math.random() * 800) + 100,
      createdAt: report.createdAt,
      read: index > 2,
    });
  });

  const recentReports = reports.filter(r => {
    const createdAt = new Date(r.createdAt);
    const now = new Date();
    return now.getTime() - createdAt.getTime() < 24 * 60 * 60 * 1000;
  });

  recentReports.slice(0, 3).forEach((report) => {
    alerts.push({
      id: `update-${report.id}`,
      reportId: report.id,
      type: "update",
      message: `New hazard report in your area: ${report.address}`,
      createdAt: report.createdAt,
      read: true,
    });
  });

  const resolvedReports = reports.filter(r => r.status === "resolved");
  resolvedReports.slice(0, 2).forEach((report) => {
    alerts.push({
      id: `resolved-${report.id}`,
      reportId: report.id,
      type: "resolved",
      message: `Good news! Hazard at ${report.address} has been resolved`,
      createdAt: report.updatedAt,
      read: true,
    });
  });

  return alerts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export default function AlertsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAlerts = useCallback(async () => {
    try {
      const reports = await getReports();
      const generatedAlerts = generateAlertsFromReports(reports);
      setAlerts(generatedAlerts);
    } catch (error) {
      console.error("Error loading alerts:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAlerts();
    }, [loadAlerts])
  );

  const handleAlertPress = async (alert: Alert) => {
    await markAlertRead(alert.id);
    setAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, read: true } : a));
    navigation.navigate("ReportDetail", { reportId: alert.reportId });
  };

  const unreadCount = alerts.filter(a => !a.read).length;

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIcon, { backgroundColor: theme.backgroundSecondary }]}>
        <Feather name="bell-off" size={48} color={theme.textSecondary} />
      </View>
      <ThemedText type="h3" style={styles.emptyTitle}>
        No Alerts
      </ThemedText>
      <ThemedText type="body" style={[styles.emptyText, { color: theme.textSecondary }]}>
        You'll receive alerts about hazards near you and updates on reports you've made or verified.
      </ThemedText>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.headerInfo}>
      {unreadCount > 0 ? (
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          You have {unreadCount} unread alert{unreadCount > 1 ? "s" : ""}
        </ThemedText>
      ) : (
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          All caught up!
        </ThemedText>
      )}
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={alerts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AlertCard alert={item} onPress={() => handleAlertPress(item)} />
        )}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.lg,
          paddingHorizontal: Spacing.lg,
          paddingBottom: tabBarHeight + Spacing.fabSize + Spacing.xl,
          flexGrow: 1,
        }}
        ListHeaderComponent={alerts.length > 0 ? renderHeader : null}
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
  headerInfo: {
    marginBottom: Spacing.lg,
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
  },
});
