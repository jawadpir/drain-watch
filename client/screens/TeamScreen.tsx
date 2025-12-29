import React, { useState, useCallback } from "react";
import { StyleSheet, View, FlatList, Pressable, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import { getTeamMembers, saveTeamMember } from "@/lib/storage";
import { TeamMember, TeamMemberRole } from "@/lib/types";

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
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMembers = useCallback(async () => {
    const data = await getTeamMembers();
    if (data.length === 0) {
      await initializeTeamMembers();
      const newData = await getTeamMembers();
      setMembers(newData);
    } else {
      setMembers(data);
    }
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMembers();
    }, [loadMembers])
  );

  const initializeTeamMembers = async () => {
    const initialTeam = [
      { name: "Muhammad Aslam", phone: "0300-1234567", role: "supervisor" as TeamMemberRole, area: "wazirabad" as const, isActive: true },
      { name: "Khalid Mahmood", phone: "0301-2345678", role: "field_reporter" as TeamMemberRole, area: "wazirabad" as const, isActive: true },
      { name: "Nadeem Ahmed", phone: "0302-3456789", role: "field_reporter" as TeamMemberRole, area: "wazirabad" as const, isActive: true },
      { name: "Sajid Hussain", phone: "0303-4567890", role: "verifier" as TeamMemberRole, area: "wazirabad" as const, isActive: true },
      { name: "Arif Khan", phone: "0304-5678901", role: "field_reporter" as TeamMemberRole, area: "ghakkar" as const, isActive: true },
      { name: "Waseem Abbas", phone: "0305-6789012", role: "field_reporter" as TeamMemberRole, area: "ghakkar" as const, isActive: true },
      { name: "Tariq Mehmood", phone: "0306-7890123", role: "verifier" as TeamMemberRole, area: "ghakkar" as const, isActive: true },
      { name: "Zahid Ali", phone: "0307-8901234", role: "field_reporter" as TeamMemberRole, area: "alipur_chattah" as const, isActive: true },
      { name: "Bilal Ahmad", phone: "0308-9012345", role: "field_reporter" as TeamMemberRole, area: "alipur_chattah" as const, isActive: true },
      { name: "Faisal Iqbal", phone: "0309-0123456", role: "verifier" as TeamMemberRole, area: "alipur_chattah" as const, isActive: true },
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
});
