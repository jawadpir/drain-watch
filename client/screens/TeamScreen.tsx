import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList, Pressable, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import { getTeamMembers, saveTeamMember, getTeamSession } from "@/lib/storage";
import { TeamMember, TeamMemberRole } from "@/lib/types";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const roleLabels: Record<TeamMemberRole, string> = {
  field_reporter: "Field Reporter",
  verifier: "Verifier",
  supervisor: "Supervisor",
};

const areaLabels: Record<string, string> = {
  wazirabad: "Wazirabad",
  ghakkar: "Ghakkar Mandi",
  alipur_chattah: "Alipur Chattah",
};

const roleColors: Record<TeamMemberRole, string> = {
  field_reporter: Colors.light.info,
  verifier: Colors.light.warning,
  supervisor: Colors.light.primary,
};

interface TeamMemberCardProps {
  member: TeamMember;
}

function TeamMemberCard({ member }: TeamMemberCardProps) {
  const { theme } = useTheme();
  const roleColor = roleColors[member.role];

  return (
    <Card style={styles.memberCard}>
      <View style={styles.memberHeader}>
        <View style={[styles.avatar, { backgroundColor: roleColor + "20" }]}>
          <Feather name="user" size={24} color={roleColor} />
        </View>
        <View style={styles.memberInfo}>
          <ThemedText type="h4">{member.name}</ThemedText>
          <View style={[styles.roleBadge, { backgroundColor: roleColor + "20" }]}>
            <ThemedText type="small" style={{ color: roleColor, fontWeight: "600" }}>
              {roleLabels[member.role]}
            </ThemedText>
          </View>
        </View>
        <View style={[styles.statusIndicator, { backgroundColor: member.isActive ? Colors.light.success : Colors.light.textSecondary }]} />
      </View>

      <View style={styles.memberDetails}>
        <View style={styles.detailRow}>
          <Feather name="map-pin" size={14} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: Spacing.xs }}>
            {areaLabels[member.area]}
          </ThemedText>
        </View>
        <View style={styles.detailRow}>
          <Feather name="phone" size={14} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: Spacing.xs }}>
            {member.phone}
          </ThemedText>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <ThemedText type="h4" style={{ color: Colors.light.primary }}>
            {member.reportsSubmitted}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            Reports
          </ThemedText>
        </View>
        <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
        <View style={styles.statItem}>
          <ThemedText type="h4" style={{ color: Colors.light.success }}>
            {member.verificationsCount}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            Verified
          </ThemedText>
        </View>
      </View>
    </Card>
  );
}

export default function TeamScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<TeamMember | null>(null);

  const loadMembers = useCallback(async () => {
    const data = await getTeamMembers();
    if (data.length === 0) {
      await initializeTeamMembers();
      const newData = await getTeamMembers();
      setMembers(newData);
    } else {
      setMembers(data);
    }
    const teamSession = await getTeamSession();
    setSession(teamSession);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMembers();
    }, [loadMembers])
  );

  const initializeTeamMembers = async () => {
    const initialTeam = [
      { name: "Muhammad Aslam", phone: "03001234567", role: "supervisor" as TeamMemberRole, area: "wazirabad" as const, isActive: true },
      { name: "Shahid Mehmood", phone: "03011234567", role: "supervisor" as TeamMemberRole, area: "ghakkar" as const, isActive: true },
      { name: "Imran Khan", phone: "03021234567", role: "supervisor" as TeamMemberRole, area: "alipur_chattah" as const, isActive: true },
      { name: "Ali Hassan", phone: "03031234567", role: "field_reporter" as TeamMemberRole, area: "wazirabad" as const, isActive: true },
      { name: "Rashid Ahmed", phone: "03041234567", role: "field_reporter" as TeamMemberRole, area: "wazirabad" as const, isActive: true },
      { name: "Faisal Mahmood", phone: "03051234567", role: "field_reporter" as TeamMemberRole, area: "ghakkar" as const, isActive: true },
      { name: "Zaheer Abbas", phone: "03061234567", role: "field_reporter" as TeamMemberRole, area: "ghakkar" as const, isActive: true },
      { name: "Khalid Hussain", phone: "03071234567", role: "verifier" as TeamMemberRole, area: "alipur_chattah" as const, isActive: true },
      { name: "Tariq Jamil", phone: "03081234567", role: "verifier" as TeamMemberRole, area: "wazirabad" as const, isActive: true },
      { name: "Nasir Mehmood", phone: "03091234567", role: "verifier" as TeamMemberRole, area: "ghakkar" as const, isActive: true },
    ];

    for (const member of initialTeam) {
      await saveTeamMember(member);
    }
  };

  const renderItem = ({ item }: { item: TeamMember }) => (
    <TeamMemberCard member={item} />
  );

  const renderHeader = () => (
    <View style={styles.headerInfo}>
      <Card style={styles.infoCard}>
        <View style={styles.infoRow}>
          <View style={[styles.infoIcon, { backgroundColor: Colors.light.primary + "20" }]}>
            <Feather name="users" size={24} color={Colors.light.primary} />
          </View>
          <View style={styles.infoContent}>
            <ThemedText type="h3">Dedicated Team</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              10 members assigned for hazard monitoring across all areas
            </ThemedText>
          </View>
        </View>
      </Card>

      {session ? (
        <Card style={styles.loginCardSuccess}>
          <View style={styles.sessionRow}>
            <Feather name="check-circle" size={20} color={Colors.light.success} />
            <View style={{ flex: 1, marginLeft: Spacing.md }}>
              <ThemedText type="body" style={{ color: Colors.light.success }}>
                Logged in as {session.name}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                You can now update report statuses
              </ThemedText>
            </View>
          </View>
          <Button onPress={() => navigation.navigate("TeamLogin")} style={{ marginTop: Spacing.md }}>
            Manage Session
          </Button>
        </Card>
      ) : (
        <Card style={styles.loginCard}>
          <ThemedText type="body" style={{ marginBottom: Spacing.sm }}>
            Are you a team member?
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.md }}>
            Login to update report statuses and manage hazards
          </ThemedText>
          <Button onPress={() => navigation.navigate("TeamLogin")}>
            Team Login
          </Button>
        </Card>
      )}

      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: roleColors.supervisor }]} />
          <ThemedText type="small">Supervisor</ThemedText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: roleColors.field_reporter }]} />
          <ThemedText type="small">Field Reporter</ThemedText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: roleColors.verifier }]} />
          <ThemedText type="small">Verifier</ThemedText>
        </View>
      </View>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={members}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.lg,
          paddingHorizontal: Spacing.lg,
          paddingBottom: insets.bottom + Spacing.xl,
        }}
        ListHeaderComponent={renderHeader}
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
  infoCard: {
    marginBottom: Spacing.md,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  infoIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  legendContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: Spacing.sm,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.xs,
  },
  memberCard: {
    marginBottom: Spacing.md,
  },
  memberHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  memberInfo: {
    flex: 1,
  },
  roleBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    alignSelf: "flex-start",
    marginTop: Spacing.xs,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  memberDetails: {
    marginTop: Spacing.md,
    gap: Spacing.xs,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statsRow: {
    flexDirection: "row",
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    height: "100%",
  },
  loginCard: {
    marginBottom: Spacing.md,
  },
  loginCardSuccess: {
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.light.success,
  },
  sessionRow: {
    flexDirection: "row",
    alignItems: "center",
  },
});
