import React, { useState, useEffect } from "react";
import { StyleSheet, View, TextInput, Alert, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import { TeamMember } from "@/lib/types";
import { teamLogin, teamLogout, getTeamSession, getTeamMembers, saveTeamMember } from "@/lib/storage";

const DEFAULT_TEAM: Omit<TeamMember, "id" | "createdAt" | "reportsSubmitted" | "verificationsCount">[] = [
  { name: "Muhammad Aslam", phone: "03001234567", role: "supervisor", area: "wazirabad", isActive: true },
  { name: "Shahid Mehmood", phone: "03011234567", role: "supervisor", area: "ghakkar", isActive: true },
  { name: "Imran Khan", phone: "03021234567", role: "supervisor", area: "alipur_chattah", isActive: true },
  { name: "Ali Hassan", phone: "03031234567", role: "field_reporter", area: "wazirabad", isActive: true },
  { name: "Rashid Ahmed", phone: "03041234567", role: "field_reporter", area: "wazirabad", isActive: true },
  { name: "Faisal Mahmood", phone: "03051234567", role: "field_reporter", area: "ghakkar", isActive: true },
  { name: "Zaheer Abbas", phone: "03061234567", role: "field_reporter", area: "ghakkar", isActive: true },
  { name: "Khalid Hussain", phone: "03071234567", role: "verifier", area: "alipur_chattah", isActive: true },
  { name: "Tariq Jamil", phone: "03081234567", role: "verifier", area: "wazirabad", isActive: true },
  { name: "Nasir Mehmood", phone: "03091234567", role: "verifier", area: "ghakkar", isActive: true },
];

export default function TeamLoginScreen() {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<TeamMember | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    initializeTeamAndSession();
  }, []);

  const initializeTeamAndSession = async () => {
    try {
      const existingMembers = await getTeamMembers();
      if (existingMembers.length === 0) {
        for (const member of DEFAULT_TEAM) {
          await saveTeamMember(member);
        }
      }

      const existingSession = await getTeamSession();
      setSession(existingSession);
    } catch (error) {
      console.error("Error initializing:", error);
    } finally {
      setInitializing(false);
    }
  };

  const handleLogin = async () => {
    if (!phone.trim()) {
      Alert.alert("Phone Required", "Please enter your registered phone number.");
      return;
    }

    setLoading(true);
    try {
      const member = await teamLogin(phone.trim());
      if (member) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setSession(member);
        Alert.alert("Welcome!", `Logged in as ${member.name}`);
      } else {
        Alert.alert("Login Failed", "Phone number not found in team roster. Contact your supervisor.");
      }
    } catch (error) {
      console.error("Login error:", error);
      Alert.alert("Error", "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await teamLogout();
          setSession(null);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        },
      },
    ]);
  };

  if (initializing) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ThemedText type="body">Loading...</ThemedText>
      </ThemedView>
    );
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "supervisor": return Colors.light.primary;
      case "field_reporter": return Colors.light.info;
      case "verifier": return Colors.light.success;
      default: return Colors.light.textSecondary;
    }
  };

  const getAreaName = (area: string) => {
    switch (area) {
      case "wazirabad": return "Wazirabad";
      case "ghakkar": return "Ghakkar Mandi";
      case "alipur_chattah": return "Alipur Chattah";
      default: return area;
    }
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={{
          paddingTop: insets.top + Spacing.xl,
          paddingHorizontal: Spacing.lg,
          paddingBottom: insets.bottom + Spacing.xl,
        }}
      >
        <View style={styles.header}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.light.info + "20" }]}>
            <Feather name="shield" size={40} color={Colors.light.info} />
          </View>
          <ThemedText type="h2" style={{ textAlign: "center", marginTop: Spacing.lg }}>
            Team Login
          </ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary, textAlign: "center", marginTop: Spacing.sm }}>
            For authorized SafeDrains team members only
          </ThemedText>
        </View>

        {session ? (
          <Card style={styles.sessionCard}>
            <View style={styles.sessionHeader}>
              <View style={[styles.avatarCircle, { backgroundColor: getRoleBadgeColor(session.role) + "20" }]}>
                <ThemedText type="h3" style={{ color: getRoleBadgeColor(session.role) }}>
                  {session.name.charAt(0)}
                </ThemedText>
              </View>
              <View style={{ flex: 1, marginLeft: Spacing.md }}>
                <ThemedText type="h4">{session.name}</ThemedText>
                <View style={[styles.roleBadge, { backgroundColor: getRoleBadgeColor(session.role) + "20" }]}>
                  <ThemedText type="small" style={{ color: getRoleBadgeColor(session.role), textTransform: "capitalize" }}>
                    {session.role.replace("_", " ")}
                  </ThemedText>
                </View>
              </View>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.sessionInfo}>
              <View style={styles.infoRow}>
                <Feather name="map-pin" size={16} color={theme.textSecondary} />
                <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>{getAreaName(session.area)}</ThemedText>
              </View>
              <View style={styles.infoRow}>
                <Feather name="phone" size={16} color={theme.textSecondary} />
                <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>{session.phone}</ThemedText>
              </View>
            </View>

            <ThemedText type="small" style={{ color: Colors.light.success, marginTop: Spacing.lg, textAlign: "center" }}>
              You can now update report statuses when viewing hazard details.
            </ThemedText>

            <Pressable onPress={handleLogout} style={[styles.logoutButton, { borderColor: Colors.light.primary }]}>
              <Feather name="log-out" size={18} color={Colors.light.primary} />
              <ThemedText type="body" style={{ color: Colors.light.primary, marginLeft: Spacing.sm }}>
                Logout
              </ThemedText>
            </Pressable>
          </Card>
        ) : (
          <Card style={styles.loginCard}>
            <ThemedText type="h4" style={{ marginBottom: Spacing.lg }}>Enter Your Phone Number</ThemedText>
            
            <View style={[styles.inputContainer, { backgroundColor: theme.backgroundSecondary, borderColor: theme.border }]}>
              <Feather name="phone" size={20} color={theme.textSecondary} />
              <TextInput
                style={[styles.input, { color: theme.text }]}
                placeholder="03XX-XXXXXXX"
                placeholderTextColor={theme.textSecondary}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                autoComplete="tel"
              />
            </View>

            <Button onPress={handleLogin} disabled={loading} style={{ marginTop: Spacing.lg }}>
              {loading ? "Logging in..." : "Login"}
            </Button>

            <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center", marginTop: Spacing.lg }}>
              Only registered team members can login. Contact AC Office Wazirabad to join the team.
            </ThemedText>
          </Card>
        )}

        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
          <Feather name="arrow-left" size={20} color={theme.text} />
          <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>Back</ThemedText>
        </Pressable>
      </KeyboardAwareScrollViewCompat>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  loginCard: {
    marginBottom: Spacing.xl,
  },
  sessionCard: {
    marginBottom: Spacing.xl,
  },
  sessionHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  roleBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.xs,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.lg,
  },
  sessionInfo: {
    gap: Spacing.sm,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    marginTop: Spacing.xl,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    paddingVertical: Spacing.md,
    marginLeft: Spacing.sm,
    fontSize: 16,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
  },
});
