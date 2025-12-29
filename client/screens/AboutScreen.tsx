import React from "react";
import { StyleSheet, View, ScrollView, Linking, Platform, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Image } from "expo-image";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

interface ContactCardProps {
  name: string;
  designation: string;
  office: string;
  phone?: string;
  icon: keyof typeof Feather.glyphMap;
  iconColor: string;
}

function ContactCard({ name, designation, office, phone, icon, iconColor }: ContactCardProps) {
  const { theme } = useTheme();

  const handleCall = () => {
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    }
  };

  return (
    <Card style={styles.contactCard}>
      <View style={styles.contactHeader}>
        <View style={[styles.iconContainer, { backgroundColor: iconColor + "20" }]}>
          <Feather name={icon} size={24} color={iconColor} />
        </View>
        <View style={styles.contactInfo}>
          <ThemedText type="h4">{name}</ThemedText>
          <ThemedText type="body" style={{ color: iconColor, fontWeight: "600" }}>
            {designation}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {office}
          </ThemedText>
        </View>
      </View>
      {phone ? (
        <Pressable onPress={handleCall} style={[styles.callButton, { backgroundColor: Colors.light.success + "15" }]}>
          <Feather name="phone" size={16} color={Colors.light.success} />
          <ThemedText type="body" style={{ color: Colors.light.success, marginLeft: Spacing.sm }}>
            {phone}
          </ThemedText>
        </Pressable>
      ) : null}
    </Card>
  );
}

interface EmergencyContactProps {
  title: string;
  number: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
}

function EmergencyContact({ title, number, icon, color }: EmergencyContactProps) {
  const { theme } = useTheme();

  const handleCall = () => {
    Linking.openURL(`tel:${number}`);
  };

  return (
    <Pressable onPress={handleCall} style={[styles.emergencyCard, { backgroundColor: color + "10", borderColor: color + "30" }]}>
      <View style={[styles.emergencyIcon, { backgroundColor: color }]}>
        <Feather name={icon} size={20} color="#FFF" />
      </View>
      <View style={styles.emergencyInfo}>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {title}
        </ThemedText>
        <ThemedText type="h4" style={{ color: color }}>
          {number}
        </ThemedText>
      </View>
      <Feather name="phone-call" size={20} color={color} />
    </Pressable>
  );
}

export default function AboutScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.lg,
          paddingHorizontal: Spacing.lg,
          paddingBottom: tabBarHeight + Spacing.xl,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Image
            source={require("../../assets/images/icon.png")}
            style={styles.appIcon}
            contentFit="contain"
          />
          <ThemedText type="h2" style={{ color: Colors.light.primary }}>
            SafeDrains
          </ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary, textAlign: "center", marginTop: Spacing.xs }}>
            DC Gujranwala/Wazirabad Initiative
          </ThemedText>
          <View style={styles.badge}>
            <ThemedText type="small" style={{ color: Colors.light.primary }}>
              Wazirabad, Ghakkar, Alipur Chattah
            </ThemedText>
          </View>
        </View>

        <ThemedText type="h3" style={styles.sectionTitle}>
          Official Administration
        </ThemedText>

        <ContactCard
          name="Naveed Ahmed"
          designation="Deputy Commissioner"
          office="DC Office Gujranwala"
          phone="055-9200661"
          icon="award"
          iconColor={Colors.light.primary}
        />

        <ContactCard
          name="Jawad Hussain Pirzada"
          designation="Assistant Commissioner"
          office="AC Office Wazirabad"
          phone="055-6601241"
          icon="user-check"
          iconColor={Colors.light.info}
        />

        <View style={styles.buttonRow}>
          <Button onPress={() => navigation.navigate("Contact")} style={{ flex: 1, marginRight: Spacing.sm }}>
            Contact Us
          </Button>
          <Button onPress={() => navigation.navigate("Team")} style={{ flex: 1 }}>
            View Team
          </Button>
        </View>

        <ThemedText type="h3" style={styles.sectionTitle}>
          Emergency Contacts
        </ThemedText>

        <View style={styles.emergencyGrid}>
          <EmergencyContact
            title="Rescue"
            number="1122"
            icon="heart"
            color={Colors.light.primary}
          />
          <EmergencyContact
            title="Police"
            number="15"
            icon="shield"
            color={Colors.light.info}
          />
          <EmergencyContact
            title="Fire Brigade"
            number="16"
            icon="alert-triangle"
            color={Colors.light.warning}
          />
          <EmergencyContact
            title="Edhi Foundation"
            number="115"
            icon="phone"
            color={Colors.light.success}
          />
        </View>

        <ThemedText type="h3" style={styles.sectionTitle}>
          About This App
        </ThemedText>

        <Card style={styles.aboutCard}>
          <ThemedText type="body" style={{ color: theme.textSecondary, lineHeight: 24 }}>
            SafeDrains is a community-driven civic safety initiative for Wazirabad District. 
            It enables residents to report uncovered manholes and open drains, helping prevent 
            life-threatening accidents.
          </ThemedText>
          <View style={styles.featureList}>
            <View style={styles.featureItem}>
              <Feather name="check-circle" size={16} color={Colors.light.success} />
              <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>
                Report hazards with photos
              </ThemedText>
            </View>
            <View style={styles.featureItem}>
              <Feather name="check-circle" size={16} color={Colors.light.success} />
              <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>
                GPS location tracking
              </ThemedText>
            </View>
            <View style={styles.featureItem}>
              <Feather name="check-circle" size={16} color={Colors.light.success} />
              <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>
                Community verification system
              </ThemedText>
            </View>
            <View style={styles.featureItem}>
              <Feather name="check-circle" size={16} color={Colors.light.success} />
              <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>
                Real-time safety alerts
              </ThemedText>
            </View>
          </View>
        </Card>

        <View style={styles.footer}>
          <ThemedText type="body" style={{ color: Colors.light.primary, textAlign: "center", fontWeight: "700" }}>
            Developed by Jawad Hussain Pirzada
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center", marginTop: Spacing.xs }}>
            Under the supervision of
          </ThemedText>
          <ThemedText type="body" style={{ color: theme.text, textAlign: "center", fontWeight: "600" }}>
            Deputy Commissioner Gujranwala/Wazirabad
          </ThemedText>
          <ThemedText type="body" style={{ color: Colors.light.info, textAlign: "center", fontWeight: "600" }}>
            Naveed Ahmed
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center", marginTop: Spacing.md }}>
            Version 1.0.0
          </ThemedText>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  appIcon: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  badge: {
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.light.primaryLight,
    borderRadius: BorderRadius.full,
  },
  sectionTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  contactCard: {
    marginBottom: Spacing.md,
  },
  contactHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  contactInfo: {
    flex: 1,
  },
  callButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.xs,
  },
  emergencyGrid: {
    gap: Spacing.md,
  },
  emergencyCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
  },
  emergencyIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  emergencyInfo: {
    flex: 1,
  },
  aboutCard: {
    marginBottom: Spacing.lg,
  },
  featureList: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  footer: {
    marginTop: Spacing.lg,
    paddingVertical: Spacing.xl,
    alignItems: "center",
  },
  buttonRow: {
    flexDirection: "row",
    marginTop: Spacing.md,
  },
});
