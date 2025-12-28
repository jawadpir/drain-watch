import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import { Alert } from "@/lib/types";

interface AlertCardProps {
  alert: Alert;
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

const alertIcons: Record<string, keyof typeof Feather.glyphMap> = {
  proximity: "alert-triangle",
  update: "bell",
  resolved: "check-circle",
};

const alertColors: Record<string, string> = {
  proximity: Colors.light.primary,
  update: Colors.light.info,
  resolved: Colors.light.success,
};

export function AlertCard({ alert, onPress }: AlertCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const iconName = alertIcons[alert.type] || "bell";
  const iconColor = alertColors[alert.type] || theme.text;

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
        {
          backgroundColor: alert.read ? theme.backgroundDefault : theme.backgroundSecondary,
          borderColor: theme.border,
        },
        animatedStyle,
      ]}
    >
      <View style={[styles.iconContainer, { backgroundColor: iconColor + "20" }]}>
        <Feather name={iconName} size={20} color={iconColor} />
      </View>
      <View style={styles.content}>
        <ThemedText type="body" style={[!alert.read && styles.unread]}>
          {alert.message}
        </ThemedText>
        <View style={styles.meta}>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {formatTimeAgo(alert.createdAt)}
          </ThemedText>
          {alert.distance ? (
            <>
              <View style={[styles.dot, { backgroundColor: theme.textSecondary }]} />
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {alert.distance < 1000 
                  ? `${Math.round(alert.distance)}m away`
                  : `${(alert.distance / 1000).toFixed(1)}km away`
                }
              </ThemedText>
            </>
          ) : null}
        </View>
      </View>
      <Feather name="chevron-right" size={20} color={theme.textSecondary} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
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
  content: {
    flex: 1,
  },
  unread: {
    fontWeight: "600",
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.xs,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginHorizontal: Spacing.sm,
  },
});
