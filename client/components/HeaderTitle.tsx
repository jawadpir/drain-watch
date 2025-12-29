import React from "react";
import { View, StyleSheet, Image } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, Colors } from "@/constants/theme";

interface HeaderTitleProps {
  title: string;
  showSubtitle?: boolean;
}

export function HeaderTitle({ title, showSubtitle = true }: HeaderTitleProps) {
  const { theme } = useTheme();
  
  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/images/icon.png")}
        style={styles.icon}
        resizeMode="contain"
      />
      <View style={styles.textContainer}>
        <ThemedText style={styles.title}>{title}</ThemedText>
        {showSubtitle ? (
          <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
            DC Gujranwala/Wazirabad Initiative
          </ThemedText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  icon: {
    width: 32,
    height: 32,
    marginRight: Spacing.sm,
    borderRadius: 8,
  },
  textContainer: {
    flexDirection: "column",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.light.primary,
    lineHeight: 20,
  },
  subtitle: {
    fontSize: 10,
    fontWeight: "500",
    lineHeight: 12,
  },
});
