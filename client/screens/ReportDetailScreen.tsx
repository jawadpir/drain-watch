import React, { useState, useEffect, useCallback } from "react";
import { StyleSheet, View, ScrollView, Image, Pressable, Alert, Linking, Platform, TextInput, Modal } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { StatusBadge } from "@/components/StatusBadge";
import { SeverityBadge } from "@/components/SeverityBadge";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors, HazardColors } from "@/constants/theme";
import { HazardReport, TeamMember, ReportStatus } from "@/lib/types";
import { getReports, verifyReport, getUser, createDefaultUser, getTeamSession, updateReportStatus } from "@/lib/storage";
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

const STATUS_OPTIONS: { label: string; value: ReportStatus; color: string }[] = [
  { label: "Reported", value: "reported", color: Colors.light.primary },
  { label: "Verified", value: "verified", color: Colors.light.info },
  { label: "In Progress", value: "inProgress", color: Colors.light.warning },
  { label: "Resolved", value: "resolved", color: Colors.light.success },
];

export default function ReportDetailScreen() {
  const route = useRoute<ReportDetailRouteProp>();
  const navigation = useNavigation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [report, setReport] = useState<HazardReport | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [hasVerified, setHasVerified] = useState(false);
  const [userId, setUserId] = useState<string>("");
  const [teamMember, setTeamMember] = useState<TeamMember | null>(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<ReportStatus | null>(null);
  const [statusNote, setStatusNote] = useState("");
  const [resolutionPhotos, setResolutionPhotos] = useState<string[]>([]);
  const [updating, setUpdating] = useState(false);

  const loadReport = useCallback(async () => {
    try {
      let user = await getUser();
      if (!user) {
        user = await createDefaultUser();
      }
      setUserId(user.id);

      const session = await getTeamSession();
      setTeamMember(session);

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

  const handleOpenStatusModal = () => {
    if (!report) return;
    setSelectedStatus(report.status);
    setStatusNote("");
    setResolutionPhotos([]);
    setShowStatusModal(true);
  };

  const handlePickResolutionPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      setResolutionPhotos(prev => [...prev, ...result.assets.map(a => a.uri)]);
    }
  };

  const handleTakeResolutionPhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      setResolutionPhotos(prev => [...prev, result.assets[0].uri]);
    }
  };

  const handleUpdateStatus = async () => {
    if (!report || !teamMember || !selectedStatus || selectedStatus === report.status) return;

    if (selectedStatus === "resolved" && resolutionPhotos.length === 0) {
      Alert.alert("Resolution Photos Required", "Please add at least one photo showing the resolved hazard.");
      return;
    }

    setUpdating(true);
    try {
      const updated = await updateReportStatus(
        report.id,
        selectedStatus,
        teamMember,
        statusNote || undefined,
        selectedStatus === "resolved" ? resolutionPhotos : undefined
      );

      if (updated) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setReport(updated);
        setShowStatusModal(false);
        Alert.alert("Status Updated", `Report status changed to ${selectedStatus}.`);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      Alert.alert("Error", "Failed to update status. Please try again.");
    } finally {
      setUpdating(false);
    }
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

      {teamMember ? (
        <View style={[styles.adminCard, { backgroundColor: Colors.light.infoLight, borderColor: Colors.light.info }]}>
          <View style={styles.adminHeader}>
            <Feather name="shield" size={20} color={Colors.light.info} />
            <ThemedText type="h4" style={{ color: Colors.light.info, marginLeft: Spacing.sm }}>
              Team Controls
            </ThemedText>
          </View>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>
            Logged in as: {teamMember.name} ({teamMember.role})
          </ThemedText>
          <Button onPress={handleOpenStatusModal} style={{ marginTop: Spacing.md }}>
            Update Status
          </Button>
        </View>
      ) : null}

      {report.statusHistory && report.statusHistory.length > 0 ? (
        <View style={[styles.historyCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
          <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>Status History</ThemedText>
          {report.statusHistory.map((change, index) => (
            <View key={index} style={styles.historyItem}>
              <View style={[styles.historyDot, { backgroundColor: Colors.light.info }]} />
              <View style={{ flex: 1 }}>
                <ThemedText type="body">
                  {change.fromStatus} → {change.toStatus}
                </ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  by {change.changedByName} • {formatDate(change.timestamp)}
                </ThemedText>
                {change.note ? (
                  <ThemedText type="small" style={{ color: theme.textSecondary, fontStyle: "italic" }}>
                    "{change.note}"
                  </ThemedText>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      ) : null}

      {report.resolutionPhotos && report.resolutionPhotos.length > 0 ? (
        <View style={{ marginTop: Spacing.lg }}>
          <ThemedText type="h4" style={{ marginBottom: Spacing.md, color: Colors.light.success }}>
            Resolution Photos
          </ThemedText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.md }}>
            {report.resolutionPhotos.map((uri, index) => (
              <Image key={index} source={{ uri }} style={styles.photo} />
            ))}
          </ScrollView>
        </View>
      ) : null}

      <Modal visible={showStatusModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.modalHeader}>
              <ThemedText type="h3">Update Status</ThemedText>
              <Pressable onPress={() => setShowStatusModal(false)}>
                <Feather name="x" size={24} color={theme.text} />
              </Pressable>
            </View>

            <View style={styles.statusOptions}>
              {STATUS_OPTIONS.map(option => (
                <Pressable
                  key={option.value}
                  onPress={() => setSelectedStatus(option.value)}
                  style={[
                    styles.statusOption,
                    { borderColor: option.color },
                    selectedStatus === option.value && { backgroundColor: option.color + "20" },
                  ]}
                >
                  <View style={[styles.statusDot, { backgroundColor: option.color }]} />
                  <ThemedText type="body" style={{ color: option.color }}>{option.label}</ThemedText>
                </Pressable>
              ))}
            </View>

            <TextInput
              style={[styles.noteInput, { backgroundColor: theme.backgroundSecondary, color: theme.text, borderColor: theme.border }]}
              placeholder="Add a note (optional)..."
              placeholderTextColor={theme.textSecondary}
              value={statusNote}
              onChangeText={setStatusNote}
              multiline
            />

            {selectedStatus === "resolved" ? (
              <View style={styles.photoSection}>
                <ThemedText type="body" style={{ marginBottom: Spacing.sm }}>
                  Resolution Photos (required):
                </ThemedText>
                <View style={styles.photoButtons}>
                  <Pressable onPress={handleTakeResolutionPhoto} style={[styles.photoButton, { backgroundColor: Colors.light.info + "20" }]}>
                    <Feather name="camera" size={20} color={Colors.light.info} />
                    <ThemedText type="small" style={{ color: Colors.light.info, marginLeft: Spacing.xs }}>Camera</ThemedText>
                  </Pressable>
                  <Pressable onPress={handlePickResolutionPhoto} style={[styles.photoButton, { backgroundColor: Colors.light.info + "20" }]}>
                    <Feather name="image" size={20} color={Colors.light.info} />
                    <ThemedText type="small" style={{ color: Colors.light.info, marginLeft: Spacing.xs }}>Gallery</ThemedText>
                  </Pressable>
                </View>
                {resolutionPhotos.length > 0 ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: Spacing.md }}>
                    {resolutionPhotos.map((uri, index) => (
                      <Image key={index} source={{ uri }} style={styles.thumbnailPhoto} />
                    ))}
                  </ScrollView>
                ) : null}
              </View>
            ) : null}

            <Button onPress={handleUpdateStatus} disabled={updating || selectedStatus === report.status} style={{ marginTop: Spacing.lg }}>
              {updating ? "Updating..." : "Confirm Update"}
            </Button>
          </View>
        </View>
      </Modal>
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
  adminCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginTop: Spacing.lg,
  },
  adminHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  historyCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginTop: Spacing.lg,
  },
  historyItem: {
    flexDirection: "row",
    marginBottom: Spacing.md,
  },
  historyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    marginRight: Spacing.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: BorderRadius.md,
    borderTopRightRadius: BorderRadius.md,
    padding: Spacing.xl,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  statusOptions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  statusOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.sm,
  },
  noteInput: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    minHeight: 80,
    textAlignVertical: "top",
  },
  photoSection: {
    marginTop: Spacing.lg,
  },
  photoButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  photoButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  thumbnailPhoto: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.sm,
    marginRight: Spacing.sm,
  },
});
