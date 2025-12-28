import React, { useEffect, useState, useCallback } from "react";
import { StyleSheet, View, Platform, Pressable, ActivityIndicator, ScrollView } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { HazardCard } from "@/components/HazardCard";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors, HazardColors } from "@/constants/theme";
import { HazardReport } from "@/lib/types";
import { getReports, initializeMockData } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const WAZIRABAD_REGION = {
  latitude: 32.4419,
  longitude: 74.1268,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

let MapView: any = null;
let Marker: any = null;

if (Platform.OS !== "web") {
  const Maps = require("react-native-maps");
  MapView = Maps.default;
  Marker = Maps.Marker;
}

export default function MapScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { theme } = useTheme();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const insets = useSafeAreaInsets();
  
  const [reports, setReports] = useState<HazardReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [locationPermission, setLocationPermission] = useState<boolean | null>(null);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [mapRef, setMapRef] = useState<any>(null);
  const [filter, setFilter] = useState<"all" | "manhole" | "drain">("all");

  const loadReports = useCallback(async () => {
    await initializeMockData();
    const data = await getReports();
    setReports(data);
    setLoading(false);
  }, []);

  const requestLocationPermission = useCallback(async () => {
    if (Platform.OS === "web") {
      setLocationPermission(false);
      return;
    }
    
    try {
      const Location = require("expo-location");
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === "granted");
      
      if (status === "granted") {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      }
    } catch (error) {
      console.error("Location error:", error);
      setLocationPermission(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadReports();
    }, [loadReports])
  );

  useEffect(() => {
    requestLocationPermission();
  }, [requestLocationPermission]);

  const centerOnUser = () => {
    if (userLocation && mapRef) {
      mapRef.animateToRegion({
        ...userLocation,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 500);
    }
  };

  const filteredReports = reports.filter(r => {
    if (filter === "all") return true;
    return r.type === filter;
  });

  const getMarkerColor = (report: HazardReport) => {
    if (report.status === "resolved") return HazardColors.resolved;
    return report.type === "manhole" ? HazardColors.manhole : HazardColors.drain;
  };

  const handleMarkerPress = (report: HazardReport) => {
    navigation.navigate("ReportDetail", { reportId: report.id });
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
        <ThemedText type="body" style={{ marginTop: Spacing.md }}>
          Loading hazard reports...
        </ThemedText>
      </ThemedView>
    );
  }

  if (Platform.OS === "web") {
    return (
      <ThemedView style={styles.container}>
        <View style={[styles.webHeader, { paddingTop: headerHeight + Spacing.md }]}>
          <View style={styles.webBanner}>
            <Feather name="map" size={24} color={Colors.light.primary} />
            <ThemedText type="body" style={styles.webBannerText}>
              For full map experience, use Expo Go on your mobile device
            </ThemedText>
          </View>
          
          <View style={[styles.filterContainer, { backgroundColor: theme.backgroundDefault, position: "relative", top: 0, left: 0, marginBottom: Spacing.md }]}>
            <Pressable
              onPress={() => setFilter("all")}
              style={[styles.filterButton, filter === "all" && { backgroundColor: Colors.light.primary }]}
            >
              <ThemedText type="caption" style={{ color: filter === "all" ? "#FFF" : theme.text }}>
                All ({reports.length})
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={() => setFilter("manhole")}
              style={[styles.filterButton, filter === "manhole" && { backgroundColor: HazardColors.manhole }]}
            >
              <ThemedText type="caption" style={{ color: filter === "manhole" ? "#FFF" : theme.text }}>
                Manholes ({reports.filter(r => r.type === "manhole").length})
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={() => setFilter("drain")}
              style={[styles.filterButton, filter === "drain" && { backgroundColor: HazardColors.drain }]}
            >
              <ThemedText type="caption" style={{ color: filter === "drain" ? "#FFF" : theme.text }}>
                Drains ({reports.filter(r => r.type === "drain").length})
              </ThemedText>
            </Pressable>
          </View>

          <View style={[styles.webStats, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.statItem}>
              <ThemedText type="h4" style={{ color: HazardColors.manhole }}>
                {reports.filter(r => r.status !== "resolved").length}
              </ThemedText>
              <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                Active
              </ThemedText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <ThemedText type="h4" style={{ color: HazardColors.resolved }}>
                {reports.filter(r => r.status === "resolved").length}
              </ThemedText>
              <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                Resolved
              </ThemedText>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <ThemedText type="h4" style={{ color: Colors.light.info }}>
                {reports.reduce((sum, r) => sum + r.verificationCount, 0)}
              </ThemedText>
              <ThemedText type="caption" style={{ color: theme.textSecondary }}>
                Verifications
              </ThemedText>
            </View>
          </View>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: Spacing.lg,
            paddingBottom: tabBarHeight + Spacing.fabSize + Spacing.xl,
          }}
        >
          <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>
            Reported Hazards
          </ThemedText>
          {filteredReports.map((report) => (
            <HazardCard
              key={report.id}
              report={report}
              onPress={() => handleMarkerPress(report)}
            />
          ))}
          {filteredReports.length === 0 ? (
            <View style={styles.emptyState}>
              <Feather name="map-pin" size={48} color={theme.textSecondary} />
              <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
                No hazards found with this filter
              </ThemedText>
            </View>
          ) : null}
        </ScrollView>
      </ThemedView>
    );
  }

  return (
    <View style={styles.container}>
      {MapView ? (
        <MapView
          ref={(ref: any) => setMapRef(ref)}
          style={styles.map}
          initialRegion={WAZIRABAD_REGION}
          showsUserLocation={locationPermission === true}
          showsMyLocationButton={false}
        >
          {Marker && filteredReports.map((report) => (
            <Marker
              key={report.id}
              coordinate={{
                latitude: report.latitude,
                longitude: report.longitude,
              }}
              pinColor={getMarkerColor(report)}
              title={report.type === "manhole" ? "Uncovered Manhole" : "Open Drain"}
              description={report.address}
              onPress={() => handleMarkerPress(report)}
            />
          ))}
        </MapView>
      ) : null}

      <View style={[styles.legend, { top: headerHeight + Spacing.md, backgroundColor: theme.backgroundDefault }]}>
        <ThemedText type="small" style={{ fontWeight: "600", marginBottom: Spacing.xs }}>
          Legend
        </ThemedText>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: HazardColors.manhole }]} />
          <ThemedText type="caption">Manhole</ThemedText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: HazardColors.drain }]} />
          <ThemedText type="caption">Open Drain</ThemedText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: HazardColors.resolved }]} />
          <ThemedText type="caption">Resolved</ThemedText>
        </View>
      </View>

      <View style={[styles.filterContainer, { top: headerHeight + Spacing.md, backgroundColor: theme.backgroundDefault }]}>
        <Pressable
          onPress={() => setFilter("all")}
          style={[styles.filterButton, filter === "all" && { backgroundColor: Colors.light.primary }]}
        >
          <ThemedText type="caption" style={{ color: filter === "all" ? "#FFF" : theme.text }}>
            All
          </ThemedText>
        </Pressable>
        <Pressable
          onPress={() => setFilter("manhole")}
          style={[styles.filterButton, filter === "manhole" && { backgroundColor: HazardColors.manhole }]}
        >
          <ThemedText type="caption" style={{ color: filter === "manhole" ? "#FFF" : theme.text }}>
            Manholes
          </ThemedText>
        </Pressable>
        <Pressable
          onPress={() => setFilter("drain")}
          style={[styles.filterButton, filter === "drain" && { backgroundColor: HazardColors.drain }]}
        >
          <ThemedText type="caption" style={{ color: filter === "drain" ? "#FFF" : theme.text }}>
            Drains
          </ThemedText>
        </Pressable>
      </View>

      {locationPermission === true ? (
        <Pressable
          onPress={centerOnUser}
          style={[
            styles.locationButton,
            { bottom: tabBarHeight + Spacing.fabSize + Spacing["2xl"], backgroundColor: theme.backgroundDefault },
          ]}
        >
          <Feather name="navigation" size={20} color={Colors.light.primary} />
        </Pressable>
      ) : null}

      <View style={[styles.statsBar, { bottom: tabBarHeight + Spacing.fabSize + Spacing.lg, backgroundColor: theme.backgroundDefault }]}>
        <View style={styles.statItem}>
          <ThemedText type="h4" style={{ color: HazardColors.manhole }}>
            {reports.filter(r => r.status !== "resolved").length}
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            Active
          </ThemedText>
        </View>
        <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
        <View style={styles.statItem}>
          <ThemedText type="h4" style={{ color: HazardColors.resolved }}>
            {reports.filter(r => r.status === "resolved").length}
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            Resolved
          </ThemedText>
        </View>
        <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
        <View style={styles.statItem}>
          <ThemedText type="h4" style={{ color: Colors.light.info }}>
            {reports.reduce((sum, r) => sum + r.verificationCount, 0)}
          </ThemedText>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            Verifications
          </ThemedText>
        </View>
      </View>
    </View>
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
  map: {
    flex: 1,
  },
  legend: {
    position: "absolute",
    right: Spacing.lg,
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.xs,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.xs,
  },
  filterContainer: {
    position: "absolute",
    left: Spacing.lg,
    flexDirection: "row",
    padding: Spacing.xs,
    borderRadius: BorderRadius.xs,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  filterButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
    marginHorizontal: 2,
  },
  locationButton: {
    position: "absolute",
    right: Spacing.lg,
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xs,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  statsBar: {
    position: "absolute",
    left: Spacing.lg,
    right: Spacing.lg,
    flexDirection: "row",
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    height: "100%",
  },
  webHeader: {
    paddingHorizontal: Spacing.lg,
  },
  webBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.primaryLight,
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.md,
  },
  webBannerText: {
    marginLeft: Spacing.md,
    flex: 1,
    color: Colors.light.primary,
  },
  webStats: {
    flexDirection: "row",
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.md,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: Spacing["3xl"],
  },
});
