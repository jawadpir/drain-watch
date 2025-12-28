import React, { useState, useCallback } from "react";
import { StyleSheet, View, Pressable, TextInput, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import { UserProfile } from "@/lib/types";
import { getUser, saveUser, createDefaultUser, clearAllData } from "@/lib/storage";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const insets = useSafeAreaInsets();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");

  const loadUser = useCallback(async () => {
    try {
      let userData = await getUser();
      if (!userData) {
        userData = await createDefaultUser();
      }
      setUser(userData);
      setEditName(userData.name);
      setEditPhone(userData.phone);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadUser();
    }, [loadUser])
  );

  const handleSave = async () => {
    if (!user) return;

    try {
      const updatedUser = {
        ...user,
        name: editName.trim() || "SafeDrains User",
        phone: editPhone.trim(),
      };
      await saveUser(updatedUser);
      setUser(updatedUser);
      setEditing(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error("Error saving user:", error);
      Alert.alert("Error", "Failed to save profile. Please try again.");
    }
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "This will delete all your reports, alerts, and profile data. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear Data",
          style: "destructive",
          onPress: async () => {
            await clearAllData();
            const newUser = await createDefaultUser();
            setUser(newUser);
            setEditName(newUser.name);
            setEditPhone(newUser.phone);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          },
        },
      ]
    );
  };

  if (!user) {
    return null;
  }

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.fabSize + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <View style={[styles.profileCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
        <View style={[styles.avatar, { backgroundColor: Colors.light.primary + "20" }]}>
          <Feather name="user" size={40} color={Colors.light.primary} />
        </View>

        {editing ? (
          <View style={styles.editForm}>
            <TextInput
              style={[styles.input, { backgroundColor: theme.backgroundSecondary, color: theme.text, borderColor: theme.border }]}
              placeholder="Your name"
              placeholderTextColor={theme.textSecondary}
              value={editName}
              onChangeText={setEditName}
            />
            <TextInput
              style={[styles.input, { backgroundColor: theme.backgroundSecondary, color: theme.text, borderColor: theme.border }]}
              placeholder="Phone number"
              placeholderTextColor={theme.textSecondary}
              value={editPhone}
              onChangeText={setEditPhone}
              keyboardType="phone-pad"
            />
            <View style={styles.editButtons}>
              <Pressable
                onPress={() => {
                  setEditing(false);
                  setEditName(user.name);
                  setEditPhone(user.phone);
                }}
                style={[styles.cancelButton, { borderColor: theme.border }]}
              >
                <ThemedText type="small">Cancel</ThemedText>
              </Pressable>
              <Pressable
                onPress={handleSave}
                style={[styles.saveButton, { backgroundColor: Colors.light.primary }]}
              >
                <ThemedText type="small" style={{ color: "#FFF" }}>Save</ThemedText>
              </Pressable>
            </View>
          </View>
        ) : (
          <>
            <ThemedText type="h3" style={styles.name}>{user.name}</ThemedText>
            {user.phone ? (
              <ThemedText type="body" style={{ color: theme.textSecondary }}>
                {user.phone}
              </ThemedText>
            ) : null}
            <Pressable
              onPress={() => setEditing(true)}
              style={[styles.editButton, { borderColor: theme.border }]}
            >
              <Feather name="edit-2" size={14} color={theme.text} />
              <ThemedText type="small" style={{ marginLeft: Spacing.xs }}>Edit Profile</ThemedText>
            </Pressable>
          </>
        )}
      </View>

      <ThemedText type="h4" style={styles.sectionTitle}>Your Impact</ThemedText>
      <View style={styles.statsRow}>
        <StatCard
          icon="file-text"
          label="Reports"
          value={user.reportsSubmitted}
          color={Colors.light.primary}
        />
        <View style={{ width: Spacing.md }} />
        <StatCard
          icon="check-circle"
          label="Verified"
          value={user.reportsVerified}
          color={Colors.light.success}
        />
        <View style={{ width: Spacing.md }} />
        <StatCard
          icon="award"
          label="Impact"
          value={user.impactScore}
          color={Colors.light.info}
        />
      </View>

      <ThemedText type="h4" style={styles.sectionTitle}>About SafeDrains</ThemedText>
      <View style={[styles.infoCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
        <ThemedText type="body" style={{ marginBottom: Spacing.md }}>
          SafeDrains is a community-driven safety initiative for Wazirabad district. Together, we can prevent accidents and save lives by reporting and monitoring uncovered manholes and open drains.
        </ThemedText>
        <View style={styles.infoRow}>
          <Feather name="map-pin" size={16} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: Spacing.sm }}>
            Serving Wazirabad District, Pakistan
          </ThemedText>
        </View>
      </View>

      <ThemedText type="h4" style={styles.sectionTitle}>Settings</ThemedText>
      <View style={[styles.settingsCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
        <Pressable style={styles.settingsItem}>
          <View style={styles.settingsItemLeft}>
            <Feather name="bell" size={20} color={theme.text} />
            <ThemedText type="body" style={{ marginLeft: Spacing.md }}>Notifications</ThemedText>
          </View>
          <Feather name="chevron-right" size={20} color={theme.textSecondary} />
        </Pressable>
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <Pressable style={styles.settingsItem}>
          <View style={styles.settingsItemLeft}>
            <Feather name="globe" size={20} color={theme.text} />
            <ThemedText type="body" style={{ marginLeft: Spacing.md }}>Language</ThemedText>
          </View>
          <View style={styles.settingsItemRight}>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginRight: Spacing.sm }}>English</ThemedText>
            <Feather name="chevron-right" size={20} color={theme.textSecondary} />
          </View>
        </Pressable>
        <View style={[styles.divider, { backgroundColor: theme.border }]} />
        <Pressable style={styles.settingsItem}>
          <View style={styles.settingsItemLeft}>
            <Feather name="help-circle" size={20} color={theme.text} />
            <ThemedText type="body" style={{ marginLeft: Spacing.md }}>Help & Support</ThemedText>
          </View>
          <Feather name="chevron-right" size={20} color={theme.textSecondary} />
        </Pressable>
      </View>

      <Pressable
        onPress={handleClearData}
        style={[styles.dangerButton, { borderColor: Colors.light.primary }]}
      >
        <Feather name="trash-2" size={18} color={Colors.light.primary} />
        <ThemedText type="body" style={{ color: Colors.light.primary, marginLeft: Spacing.sm }}>
          Clear All Data
        </ThemedText>
      </Pressable>

      <ThemedText type="caption" style={[styles.version, { color: theme.textSecondary }]}>
        SafeDrains v1.0.0
      </ThemedText>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  name: {
    marginBottom: Spacing.xs,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    marginTop: Spacing.md,
  },
  editForm: {
    width: "100%",
    marginTop: Spacing.md,
  },
  input: {
    height: Spacing.inputHeight,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    fontSize: 16,
  },
  editButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: Spacing.md,
  },
  cancelButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  saveButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  sectionTitle: {
    marginBottom: Spacing.md,
    marginTop: Spacing.lg,
  },
  statsRow: {
    flexDirection: "row",
  },
  infoCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  settingsCard: {
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    overflow: "hidden",
  },
  settingsItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
  },
  settingsItemLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  settingsItemRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  divider: {
    height: 1,
    marginHorizontal: Spacing.lg,
  },
  dangerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginTop: Spacing["2xl"],
  },
  version: {
    textAlign: "center",
    marginTop: Spacing.xl,
  },
});
