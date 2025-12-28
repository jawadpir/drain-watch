import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  View,
  Pressable,
  Image,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
  Linking,
} from "react-native";
import { TextInput } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors, HazardColors } from "@/constants/theme";
import { HazardType } from "@/lib/types";
import { saveReport, getUser, createDefaultUser } from "@/lib/storage";

type Severity = "low" | "medium" | "high" | "critical";

const severityOptions: { value: Severity; label: string; color: string }[] = [
  { value: "low", label: "Low", color: "#16A34A" },
  { value: "medium", label: "Medium", color: "#F59E0B" },
  { value: "high", label: "High", color: "#EA580C" },
  { value: "critical", label: "Critical", color: "#DC2626" },
];

export default function CreateReportScreen() {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const [hazardType, setHazardType] = useState<HazardType>("manhole");
  const [severity, setSeverity] = useState<Severity>("medium");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(true);

  const getLocation = useCallback(async () => {
    setLocationLoading(true);
    
    // On web, location often doesn't work well - use default Wazirabad location
    if (Platform.OS === "web") {
      setAddress("Wazirabad, Gujranwala, Punjab");
      setLocation({ latitude: 32.4419, longitude: 74.1268 });
      setLocationLoading(false);
      return;
    }
    
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        // Use default location if permission denied
        setAddress("Wazirabad, Gujranwala, Punjab");
        setLocation({ latitude: 32.4419, longitude: 74.1268 });
        setLocationLoading(false);
        return;
      }

      // Try to get last known location first (instant)
      const lastKnown = await Location.getLastKnownPositionAsync();
      if (lastKnown) {
        setLocation({
          latitude: lastKnown.coords.latitude,
          longitude: lastKnown.coords.longitude,
        });
        // Also try to get address for last known
        try {
          const [geocode] = await Location.reverseGeocodeAsync({
            latitude: lastKnown.coords.latitude,
            longitude: lastKnown.coords.longitude,
          });
          if (geocode) {
            const parts = [geocode.street, geocode.city, geocode.region].filter(Boolean);
            setAddress(parts.join(", ") || "Wazirabad, Pakistan");
          }
        } catch {
          // Ignore geocode errors for last known
        }
      }

      // Then get current location with timeout and balanced accuracy
      const currentLocation = await Promise.race([
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }),
        new Promise<null>((_, reject) => 
          setTimeout(() => reject(new Error("Location timeout")), 8000)
        ),
      ]);
      
      if (currentLocation) {
        setLocation({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        });

        try {
          const [geocode] = await Location.reverseGeocodeAsync({
            latitude: currentLocation.coords.latitude,
            longitude: currentLocation.coords.longitude,
          });

          if (geocode) {
            const parts = [geocode.street, geocode.city, geocode.region].filter(Boolean);
            setAddress(parts.join(", ") || "Wazirabad, Pakistan");
          }
        } catch {
          setAddress("Wazirabad, Pakistan");
        }
      }
    } catch (error) {
      console.error("Error getting location:", error);
      // Use default Wazirabad location on any error
      setAddress("Wazirabad, Gujranwala, Punjab");
      setLocation({ latitude: 32.4419, longitude: 74.1268 });
    } finally {
      setLocationLoading(false);
    }
  }, []);

  useEffect(() => {
    getLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pickImage = async () => {
    if (photos.length >= 3) {
      Alert.alert("Limit Reached", "You can add up to 3 photos per report.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotos([...photos, result.assets[0].uri]);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const takePhoto = async () => {
    if (photos.length >= 3) {
      Alert.alert("Limit Reached", "You can add up to 3 photos per report.");
      return;
    }

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "Camera permission is needed to take photos.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotos([...photos, result.assets[0].uri]);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSubmit = async () => {
    if (!location) {
      Alert.alert("Location Required", "Please wait for location to be detected or enable location services.");
      return;
    }

    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      let user = await getUser();
      if (!user) {
        user = await createDefaultUser();
      }

      await saveReport({
        type: hazardType,
        status: "reported",
        latitude: location.latitude,
        longitude: location.longitude,
        address: address || "Wazirabad, Pakistan",
        description,
        photos,
        severity,
        reporterName: user.name,
        reporterId: user.id,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Report Submitted",
        "Thank you for helping keep our community safe! Your report has been submitted for verification.",
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      console.error("Error saving report:", error);
      Alert.alert("Error", "Failed to submit report. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isValid = location !== null;

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <ThemedText type="h4" style={styles.sectionTitle}>
        Hazard Type
      </ThemedText>
      <View style={styles.typeContainer}>
        <Pressable
          onPress={() => setHazardType("manhole")}
          style={[
            styles.typeButton,
            { borderColor: hazardType === "manhole" ? HazardColors.manhole : theme.border },
            hazardType === "manhole" && { backgroundColor: HazardColors.manhole + "15" },
          ]}
        >
          <Feather
            name="circle"
            size={24}
            color={hazardType === "manhole" ? HazardColors.manhole : theme.textSecondary}
          />
          <ThemedText
            type="body"
            style={[
              styles.typeLabel,
              { color: hazardType === "manhole" ? HazardColors.manhole : theme.text },
            ]}
          >
            Uncovered Manhole
          </ThemedText>
        </Pressable>
        <Pressable
          onPress={() => setHazardType("drain")}
          style={[
            styles.typeButton,
            { borderColor: hazardType === "drain" ? HazardColors.drain : theme.border },
            hazardType === "drain" && { backgroundColor: HazardColors.drain + "15" },
          ]}
        >
          <Feather
            name="droplet"
            size={24}
            color={hazardType === "drain" ? HazardColors.drain : theme.textSecondary}
          />
          <ThemedText
            type="body"
            style={[
              styles.typeLabel,
              { color: hazardType === "drain" ? HazardColors.drain : theme.text },
            ]}
          >
            Open Drain
          </ThemedText>
        </Pressable>
      </View>

      <ThemedText type="h4" style={styles.sectionTitle}>
        Photos
      </ThemedText>
      <View style={styles.photosContainer}>
        {photos.map((uri, index) => (
          <View key={index} style={styles.photoWrapper}>
            <Image source={{ uri }} style={styles.photo} />
            <Pressable
              onPress={() => removePhoto(index)}
              style={[styles.removePhotoButton, { backgroundColor: Colors.light.primary }]}
            >
              <Feather name="x" size={14} color="#FFF" />
            </Pressable>
          </View>
        ))}
        {photos.length < 3 ? (
          <View style={styles.photoButtons}>
            <Pressable
              onPress={takePhoto}
              style={[styles.addPhotoButton, { borderColor: theme.border }]}
            >
              <Feather name="camera" size={24} color={theme.textSecondary} />
              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }}>
                Camera
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={pickImage}
              style={[styles.addPhotoButton, { borderColor: theme.border }]}
            >
              <Feather name="image" size={24} color={theme.textSecondary} />
              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }}>
                Gallery
              </ThemedText>
            </Pressable>
          </View>
        ) : null}
      </View>

      <ThemedText type="h4" style={styles.sectionTitle}>
        Location
      </ThemedText>
      <View style={[styles.locationCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
        {locationLoading ? (
          <View style={styles.locationLoading}>
            <ActivityIndicator size="small" color={Colors.light.primary} />
            <ThemedText type="body" style={{ marginLeft: Spacing.md }}>
              Detecting location...
            </ThemedText>
          </View>
        ) : location ? (
          <View style={styles.locationContent}>
            <View style={styles.locationInfo}>
              <Feather name="map-pin" size={20} color={Colors.light.primary} />
              <ThemedText type="body" style={styles.locationText} numberOfLines={2}>
                {address || "Location detected"}
              </ThemedText>
            </View>
            <Pressable onPress={getLocation} style={styles.refreshButton}>
              <Feather name="refresh-cw" size={18} color={theme.textSecondary} />
            </Pressable>
          </View>
        ) : (
          <Pressable onPress={getLocation} style={styles.locationRetry}>
            <Feather name="alert-circle" size={20} color={Colors.light.primary} />
            <ThemedText type="body" style={{ marginLeft: Spacing.md, flex: 1 }}>
              Tap to detect location
            </ThemedText>
            <Feather name="refresh-cw" size={18} color={Colors.light.primary} />
          </Pressable>
        )}
      </View>

      <ThemedText type="h4" style={styles.sectionTitle}>
        Severity
      </ThemedText>
      <View style={styles.severityContainer}>
        {severityOptions.map((option) => (
          <Pressable
            key={option.value}
            onPress={() => setSeverity(option.value)}
            style={[
              styles.severityButton,
              { borderColor: severity === option.value ? option.color : theme.border },
              severity === option.value && { backgroundColor: option.color + "15" },
            ]}
          >
            <View style={[styles.severityDot, { backgroundColor: option.color }]} />
            <ThemedText
              type="small"
              style={{ color: severity === option.value ? option.color : theme.text }}
            >
              {option.label}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      <ThemedText type="h4" style={styles.sectionTitle}>
        Description (Optional)
      </ThemedText>
      <TextInput
        style={[
          styles.textInput,
          {
            backgroundColor: theme.backgroundDefault,
            borderColor: theme.border,
            color: theme.text,
          },
        ]}
        placeholder="Add additional details about the hazard..."
        placeholderTextColor={theme.textSecondary}
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={4}
        textAlignVertical="top"
      />

      <Button onPress={handleSubmit} disabled={!isValid || loading} style={styles.submitButton}>
        {loading ? "Submitting..." : "Submit Report"}
      </Button>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    marginBottom: Spacing.md,
    marginTop: Spacing.lg,
  },
  typeContainer: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  typeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
  },
  typeLabel: {
    marginLeft: Spacing.sm,
    fontWeight: "600",
  },
  photosContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
  },
  photoWrapper: {
    position: "relative",
  },
  photo: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.xs,
  },
  removePhotoButton: {
    position: "absolute",
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  photoButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  addPhotoButton: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.xs,
    borderWidth: 2,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
  },
  locationCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  locationLoading: {
    flexDirection: "row",
    alignItems: "center",
  },
  locationContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  locationInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  locationText: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  locationRetry: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  refreshButton: {
    padding: Spacing.sm,
  },
  severityContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  severityButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  severityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.xs,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    padding: Spacing.lg,
    minHeight: 100,
    fontSize: 16,
  },
  submitButton: {
    marginTop: Spacing["2xl"],
  },
});
