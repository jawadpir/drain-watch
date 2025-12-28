import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { StatusBadge } from "@/components/StatusBadge";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, HazardColors } from "@/constants/theme";
import { HazardReport } from "@/lib/types";

interface HazardCardProps {
  report: HazardReport;
  onPress?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

export function HazardCard({ report, onPress }: HazardCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const hazardColor = report.type === "manhole" ? HazardColors.manhole : HazardColors.drain;
  const hazardIcon = report.type === "manhole" ? "circle" : "droplet";
  const hazardLabel = report.type === "manhole" ? "Uncovered Manhole" : "Open Drain";

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
        animatedStyle,
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: hazardColor + "20" }]}>
          <Feather name={hazardIcon} size={20} color={hazardColor} />
        </View>
        <View style={styles.headerText}>
          <ThemedText type="h4" style={{ color: hazardColor }}>
            {hazardLabel}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {formatTimeAgo(report.createdAt)}
          </ThemedText>
        </View>
        <StatusBadge status={report.status} />
      </View>

      <View style={styles.addressRow}>
        <Feather name="map-pin" size={14} color={theme.textSecondary} />
        <ThemedText type="small" style={[styles.address, { color: theme.textSecondary }]} numberOfLines={1}>
          {report.address}
        </ThemedText>
      </View>

      {report.description ? (
        <ThemedText type="body" style={styles.description} numberOfLines={2}>
          {report.description}
        </ThemedText>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.footerItem}>
          <Feather name="user" size={14} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
            {report.reporterName}
          </ThemedText>
        </View>
        <View style={styles.footerItem}>
          <Feather name="check-circle" size={14} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
            {report.verificationCount} verified
          </ThemedText>
        </View>
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  headerText: {
    flex: 1,
  },
  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  address: {
    marginLeft: Spacing.xs,
    flex: 1,
  },
  description: {
    marginBottom: Spacing.md,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
  },
});
