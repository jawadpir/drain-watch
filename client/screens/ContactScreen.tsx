import React, { useState } from "react";
import { StyleSheet, View, TextInput, Alert, Platform, Linking } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useHeaderHeight } from "@react-navigation/elements";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";
import { saveComplaint, Complaint } from "@/lib/storage";

type ComplaintType = "app_issue" | "suggestion" | "hazard_followup" | "general";

const complaintTypes: { value: ComplaintType; label: string; icon: keyof typeof Feather.glyphMap }[] = [
  { value: "app_issue", label: "App Issue", icon: "alert-circle" },
  { value: "suggestion", label: "Suggestion", icon: "message-square" },
  { value: "hazard_followup", label: "Hazard Follow-up", icon: "map-pin" },
  { value: "general", label: "General Query", icon: "help-circle" },
];

export default function ContactScreen() {
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [complaintType, setComplaintType] = useState<ComplaintType>("general");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert("Required", "Please enter your name");
      return;
    }
    if (!phone.trim()) {
      Alert.alert("Required", "Please enter your phone number");
      return;
    }
    if (!message.trim()) {
      Alert.alert("Required", "Please enter your message");
      return;
    }

    setSubmitting(true);
    try {
      await saveComplaint({
        name: name.trim(),
        phone: phone.trim(),
        type: complaintType,
        message: message.trim(),
      });

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      Alert.alert(
        "Submitted",
        "Your message has been recorded. Our team will contact you soon.",
        [{ text: "OK" }]
      );

      setName("");
      setPhone("");
      setMessage("");
      setComplaintType("general");
    } catch (error) {
      Alert.alert("Error", "Failed to submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCallAC = () => {
    Linking.openURL("tel:055-6601241");
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.lg,
          paddingHorizontal: Spacing.lg,
          paddingBottom: insets.bottom + Spacing.xl,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <View style={[styles.iconContainer, { backgroundColor: Colors.light.info + "20" }]}>
              <Feather name="phone-call" size={24} color={Colors.light.info} />
            </View>
            <View style={styles.infoContent}>
              <ThemedText type="h4">Direct Contact</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                AC Office Wazirabad
              </ThemedText>
            </View>
          </View>
          <Button onPress={handleCallAC}>
            Call AC Office: 055-6601241
          </Button>
        </Card>

        <ThemedText type="h3" style={styles.sectionTitle}>
          Submit Feedback
        </ThemedText>

        <Card style={styles.formCard}>
          <ThemedText type="body" style={{ fontWeight: "600", marginBottom: Spacing.sm }}>
            Your Name
          </ThemedText>
          <TextInput
            style={[styles.input, { backgroundColor: theme.backgroundSecondary, color: theme.text, borderColor: theme.border }]}
            placeholder="Enter your name"
            placeholderTextColor={theme.textSecondary}
            value={name}
            onChangeText={setName}
          />

          <ThemedText type="body" style={{ fontWeight: "600", marginBottom: Spacing.sm, marginTop: Spacing.md }}>
            Phone Number
          </ThemedText>
          <TextInput
            style={[styles.input, { backgroundColor: theme.backgroundSecondary, color: theme.text, borderColor: theme.border }]}
            placeholder="03XX-XXXXXXX"
            placeholderTextColor={theme.textSecondary}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <ThemedText type="body" style={{ fontWeight: "600", marginBottom: Spacing.sm, marginTop: Spacing.md }}>
            Type of Message
          </ThemedText>
          <View style={styles.typeGrid}>
            {complaintTypes.map((type) => (
              <View
                key={type.value}
                style={[
                  styles.typeOption,
                  {
                    backgroundColor: complaintType === type.value ? Colors.light.primary : theme.backgroundSecondary,
                    borderColor: complaintType === type.value ? Colors.light.primary : theme.border,
                  },
                ]}
                onTouchEnd={() => setComplaintType(type.value)}
              >
                <Feather 
                  name={type.icon} 
                  size={18} 
                  color={complaintType === type.value ? "#FFF" : theme.textSecondary} 
                />
                <ThemedText 
                  type="small" 
                  style={{ 
                    color: complaintType === type.value ? "#FFF" : theme.text,
                    marginTop: Spacing.xs,
                    textAlign: "center",
                  }}
                >
                  {type.label}
                </ThemedText>
              </View>
            ))}
          </View>

          <ThemedText type="body" style={{ fontWeight: "600", marginBottom: Spacing.sm, marginTop: Spacing.md }}>
            Your Message
          </ThemedText>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              { backgroundColor: theme.backgroundSecondary, color: theme.text, borderColor: theme.border },
            ]}
            placeholder="Describe your issue, suggestion, or query..."
            placeholderTextColor={theme.textSecondary}
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />

          <Button
            onPress={handleSubmit}
            disabled={submitting}
            style={{ marginTop: Spacing.lg }}
          >
            {submitting ? "Submitting..." : "Submit Feedback"}
          </Button>
        </Card>

        <Card style={styles.noteCard}>
          <View style={styles.noteHeader}>
            <Feather name="info" size={18} color={Colors.light.info} />
            <ThemedText type="body" style={{ fontWeight: "600", marginLeft: Spacing.sm }}>
              Note
            </ThemedText>
          </View>
          <ThemedText type="small" style={{ color: theme.textSecondary, lineHeight: 20 }}>
            Your feedback helps us improve SafeDrains. All complaints and suggestions are reviewed by the AC Office Wazirabad team. For urgent hazards, please report directly through the app's main reporting feature.
          </ThemedText>
        </Card>
      </KeyboardAwareScrollViewCompat>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  infoCard: {
    marginBottom: Spacing.lg,
  },
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  iconContainer: {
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
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  formCard: {
    marginBottom: Spacing.lg,
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.xs,
    padding: Spacing.md,
    fontSize: 16,
  },
  textArea: {
    minHeight: 120,
  },
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  typeOption: {
    flex: 1,
    minWidth: "45%",
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
    alignItems: "center",
  },
  noteCard: {
    marginBottom: Spacing.lg,
  },
  noteHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
});
