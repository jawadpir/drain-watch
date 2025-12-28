import React, { useState, useEffect, useCallback } from "react";
import { StyleSheet, View, ScrollView, Image, Pressable, Alert, Linking, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { StatusBadge } from "@/components/StatusBadge";
import { SeverityBadge } from "@/components/SeverityBadge";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors, HazardColors } from "@/constants/theme";
import { HazardReport } from "@/lib/types";
import { getReports, verifyReport, getUser, createDefaultUser } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type ReportDetailRouteProp = RouteProp<RootStackParamList, "ReportDetail">;

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ReportDetailScreen() {
  const route = useRoute<ReportDetailRouteProp>();
  const navigation = useNavigation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [report, setReport] = useState<HazardReport | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [hasVerified, setHasVerified] = useState(false);
  const [userId, setUserId] = useState<string>("");

  const loadReport = useCallback(async () => {
    try {
      let user = await getUser();
      if (!user) {
        user = await createDefaultUser();
      }
      setUserId(user.id);

      const reports = await getReports();
      const foundReport = reports.find(r => r.id === route.params.reportId);
      if (foundReport) {
        setReport(foundReport);
        setHasVerified(foundReport.verifiedBy.includes(user.id));
      }
    } catch (error) {
      console.error("Error loading report:", error);
    }
  }, [route.params.reportId]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handleVerify = async () => {
    if (!report || hasVerified || verifying) return;

    setVerifying(true);
    try {
      const success = await verifyReport(report.id, userId);
      if (success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setHasVerified(true);
        setReport(prev => prev ? {
          ...prev,
          verificationCount: prev.verificationCount + 1,
          verifiedBy: [...prev.verifiedBy, userId],
        } : null);
        Alert.alert("Verified!", "Thank you for helping verify this hazard report.");
      } else {
        Alert.alert("Already Verified", "You have already verified this report.");
      }
    } catch (error) {
      console.error("Error verifying report:", error);
      Alert.alert("Error", "Failed to verify report. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  const handleGetDirections = () => {
    if (!report) return;

    const url = Platform.select({
      ios: `maps://app?daddr=${report.latitude},${report.longitude}`,
      android: `google.navigation:q=${report.latitude},${report.longitude}`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${report.latitude},${report.longitude}`,
    });

    Linking.openURL(url).catch(() => {
      Linking.openURL(
        `https://www.google.com/maps/dir/?api=1&destination=${report.latitude},${report.longitude}`
      );
    });
  };

  if (!report) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ThemedText type="body">Loading...</ThemedText>
      </ThemedView>
    );
  }

  const hazardColor = report.type === "manhole" ? HazardColors.manhole : HazardColors.drain;
  const hazardIcon = report.type === "manhole" ? "circle" : "droplet";
  const hazardLabel = report.type === "manhole" ? "Uncovered Manhole" : "Open Drain";
  const isOwner = report.reporterId === userId;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: hazardColor + "20" }]}>
          <Feather name={hazardIcon} size={32} color={hazardColor} />
        </View>
        <View style={styles.headerText}>
          <ThemedText type="h2" style={{ color: hazardColor }}>{hazardLabel}</ThemedText>
          <View style={styles.badges}>
            <StatusBadge status={report.status} />
            <View style={{ width: Spacing.sm }} />
            <SeverityBadge severity={report.severity} />
          </View>
        </View>
      </View>

      {report.photos.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.photosContainer}
          contentContainerStyle={{ gap: Spacing.md }}
        >
          {report.photos.map((uri, index) => (
            <Image key={index} source={{ uri }} style={styles.photo} />
          ))}
        </ScrollView>
      ) : (
        <View style={[styles.noPhoto, { backgroundColor: theme.backgroundSecondary }]}>
          <Feather name="image" size={48} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>
            No photos attached
          </ThemedText>
        </View>
      )}

      <View style={[styles.infoCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
        <View style={styles.infoRow}>
          <Feather name="map-pin" size={18} color={Colors.light.primary} />
          <ThemedText type="body" style={styles.infoText}>{report.address}</ThemedText>
        </View>
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <View style={styles.infoRow}>
          <Feather name="user" size={18} color={theme.textSecondary} />
          <ThemedText type="body" style={styles.infoText}>
            Reported by {report.reporterName}
            {isOwner ? " (You)" : ""}
          </ThemedText>
        </View>
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <View style={styles.infoRow}>
          <Feather name="clock" size={18} color={theme.textSecondary} />
          <ThemedText type="body" style={styles.infoText}>{formatDate(report.createdAt)}</ThemedText>
        </View>
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <View style={styles.infoRow}>
          <Feather name="check-circle" size={18} color={Colors.light.success} />
          <ThemedText type="body" style={styles.infoText}>
            {report.verificationCount} community verification{report.verificationCount !== 1 ? "s" : ""}
          </ThemedText>
        </View>
      </View>

      {report.description ? (
        <View style={[styles.descriptionCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
          <ThemedText type="h4" style={{ marginBottom: Spacing.sm }}>Description</ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            {report.description}
          </ThemedText>
        </View>
      ) : null}

      <View style={styles.actionButtons}>
        {report.status !== "resolved" ? (
          <Button
            onPress={handleVerify}
            disabled={hasVerified || verifying}
            style={{ flex: 1, marginRight: Spacing.md }}
          >
            {hasVerified ? "Verified" : verifying ? "Verifying..." : "Verify This Report"}
          </Button>
        ) : null}
        <Pressable
          onPress={handleGetDirections}
          style={[styles.directionsButton, { borderColor: Colors.light.info }]}
        >
          <Feather name="navigation" size={20} color={Colors.light.info} />
          <ThemedText type="body" style={{ color: Colors.light.info, marginLeft: Spacing.sm }}>
            Directions
          </ThemedText>
        </Pressable>
      </View>

      {report.status !== "resolved" ? (
        <View style={[styles.warningCard, { backgroundColor: Colors.light.primaryLight, borderColor: Colors.light.primary }]}>
          <Feather name="alert-triangle" size={20} color={Colors.light.primary} />
          <ThemedText type="small" style={{ color: Colors.light.primary, marginLeft: Spacing.md, flex: 1 }}>
            Be careful when approaching this location. Always prioritize your safety.
          </ThemedText>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: Spacing.xl,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.lg,
  },
  headerText: {
    flex: 1,
  },
  badges: {
    flexDirection: "row",
    marginTop: Spacing.sm,
  },
  photosContainer: {
    marginBottom: Spacing.xl,
  },
  photo: {
    width: 200,
    height: 150,
    borderRadius: BorderRadius.sm,
  },
  noPhoto: {
    height: 150,
    borderRadius: BorderRadius.sm,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  infoCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  infoText: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.xs,
  },
  descriptionCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  actionButtons: {
    flexDirection: "row",
    marginBottom: Spacing.lg,
  },
  directionsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
  },
  warningCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
});
