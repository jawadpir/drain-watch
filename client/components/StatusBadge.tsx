import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { BorderRadius, Spacing, StatusColors } from "@/constants/theme";
import { ReportStatus } from "@/lib/types";

interface StatusBadgeProps {
  status: ReportStatus;
}

const statusLabels: Record<ReportStatus, string> = {
  reported: "Reported",
  verified: "Verified",
  inProgress: "In Progress",
  resolved: "Resolved",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const backgroundColor = StatusColors[status];

  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <ThemedText style={styles.text}>{statusLabels[status]}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    alignSelf: "flex-start",
  },
  text: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
});
