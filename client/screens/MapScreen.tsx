import React, { useState, useCallback, useRef } from "react";
import { StyleSheet, View, Platform, Pressable, ActivityIndicator } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, Colors, HazardColors } from "@/constants/theme";
import { HazardReport } from "@/lib/types";
import { getReports, initializeMockData } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

const WAZIRABAD_CENTER = {
  latitude: 32.4419,
  longitude: 74.1268,
};

export default function MapScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const webViewRef = useRef<WebView>(null);
  
  const [reports, setReports] = useState<HazardReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "manhole" | "drain">("all");

  const loadReports = useCallback(async () => {
    await initializeMockData();
    const data = await getReports();
    setReports(data);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadReports();
    }, [loadReports])
  );

  const filteredReports = reports.filter(r => {
    if (filter === "all") return true;
    return r.type === filter;
  });

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === "markerClick" && data.reportId) {
        navigation.navigate("ReportDetail", { reportId: data.reportId });
      }
    } catch (e) {
      console.error("Error parsing WebView message:", e);
    }
  };

  const getMapHTML = () => {
    const markersData = filteredReports.map(report => ({
      id: report.id,
      lat: report.latitude,
      lng: report.longitude,
      type: report.type,
      status: report.status,
      address: report.address,
      severity: report.severity,
    }));

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { height: 100%; width: 100%; }
    #map { height: 100%; width: 100%; }
    .custom-marker {
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    }
    .marker-manhole { background-color: ${HazardColors.manhole}; }
    .marker-drain { background-color: ${HazardColors.drain}; }
    .marker-resolved { background-color: ${HazardColors.resolved}; opacity: 0.7; }
    .leaflet-popup-content-wrapper {
      border-radius: 12px;
      padding: 0;
    }
    .popup-content {
      padding: 12px;
      min-width: 180px;
    }
    .popup-title {
      font-weight: 600;
      font-size: 14px;
      margin-bottom: 4px;
      color: #1a1a1a;
    }
    .popup-address {
      font-size: 12px;
      color: #666;
      margin-bottom: 8px;
    }
    .popup-status {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 500;
      text-transform: capitalize;
    }
    .status-reported { background: #FEE2E2; color: #DC2626; }
    .status-verified { background: #DBEAFE; color: #2563EB; }
    .status-inProgress { background: #FEF3C7; color: #D97706; }
    .status-resolved { background: #D1FAE5; color: #059669; }
    .popup-btn {
      display: block;
      width: 100%;
      margin-top: 10px;
      padding: 8px;
      background: ${Colors.light.primary};
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .leaflet-control-attribution {
      font-size: 10px;
      background: rgba(255,255,255,0.8) !important;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const markers = ${JSON.stringify(markersData)};
    
    const map = L.map('map', {
      zoomControl: true,
      attributionControl: true
    }).setView([${WAZIRABAD_CENTER.latitude}, ${WAZIRABAD_CENTER.longitude}], 14);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    
    function createMarkerIcon(type, status) {
      const size = 28;
      const isResolved = status === 'resolved';
      const colorClass = isResolved ? 'marker-resolved' : (type === 'manhole' ? 'marker-manhole' : 'marker-drain');
      const icon = type === 'manhole' ? '●' : '◆';
      
      return L.divIcon({
        className: '',
        html: '<div class="custom-marker ' + colorClass + '" style="width:' + size + 'px;height:' + size + 'px;font-size:14px;color:white;">' + icon + '</div>',
        iconSize: [size, size],
        iconAnchor: [size/2, size/2],
        popupAnchor: [0, -size/2]
      });
    }
    
    markers.forEach(function(m) {
      const typeLabel = m.type === 'manhole' ? 'Uncovered Manhole' : 'Open Drain';
      const severityColors = {
        low: '#22C55E',
        medium: '#EAB308',
        high: '#F97316',
        critical: '#DC2626'
      };
      
      const marker = L.marker([m.lat, m.lng], {
        icon: createMarkerIcon(m.type, m.status)
      }).addTo(map);
      
      const popupContent = '<div class="popup-content">' +
        '<div class="popup-title">' + typeLabel + '</div>' +
        '<div class="popup-address">' + m.address + '</div>' +
        '<span class="popup-status status-' + m.status + '">' + m.status.replace('inProgress', 'In Progress') + '</span>' +
        '<button class="popup-btn" onclick="window.ReactNativeWebView.postMessage(JSON.stringify({type:\\'markerClick\\',reportId:\\'' + m.id + '\\'}))">View Details</button>' +
        '</div>';
      
      marker.bindPopup(popupContent);
    });
    
    if (markers.length > 0) {
      const bounds = L.latLngBounds(markers.map(m => [m.lat, m.lng]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    }
  </script>
</body>
</html>
    `;
  };

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
        <ThemedText type="body" style={{ marginTop: Spacing.md }}>
          Loading hazard map...
        </ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.filterContainer, { top: insets.top + 60, backgroundColor: theme.backgroundDefault }]}>
        <Pressable
          onPress={() => setFilter("all")}
          style={[styles.filterButton, filter === "all" && { backgroundColor: Colors.light.primary }]}
        >
          <ThemedText type="small" style={{ color: filter === "all" ? "#FFF" : theme.text }}>
            All ({reports.length})
          </ThemedText>
        </Pressable>
        <Pressable
          onPress={() => setFilter("manhole")}
          style={[styles.filterButton, filter === "manhole" && { backgroundColor: HazardColors.manhole }]}
        >
          <ThemedText type="small" style={{ color: filter === "manhole" ? "#FFF" : theme.text }}>
            Manholes
          </ThemedText>
        </Pressable>
        <Pressable
          onPress={() => setFilter("drain")}
          style={[styles.filterButton, filter === "drain" && { backgroundColor: HazardColors.drain }]}
        >
          <ThemedText type="small" style={{ color: filter === "drain" ? "#FFF" : theme.text }}>
            Drains
          </ThemedText>
        </Pressable>
      </View>

      <View style={[styles.statsContainer, { top: insets.top + 110, backgroundColor: theme.backgroundDefault }]}>
        <View style={styles.statItem}>
          <Feather name="alert-circle" size={16} color={HazardColors.manhole} />
          <ThemedText type="small" style={{ marginLeft: 4, color: theme.text }}>
            {reports.filter(r => r.status !== "resolved").length} Active
          </ThemedText>
        </View>
        <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
        <View style={styles.statItem}>
          <Feather name="check-circle" size={16} color={HazardColors.resolved} />
          <ThemedText type="small" style={{ marginLeft: 4, color: theme.text }}>
            {reports.filter(r => r.status === "resolved").length} Resolved
          </ThemedText>
        </View>
      </View>

      <WebView
        ref={webViewRef}
        source={{ html: getMapHTML() }}
        style={styles.map}
        onMessage={handleMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        renderLoading={() => (
          <View style={styles.mapLoading}>
            <ActivityIndicator size="large" color={Colors.light.primary} />
          </View>
        )}
      />

      <View style={[styles.attribution, { bottom: insets.bottom + 80 }]}>
        <ThemedText type="small" style={{ color: theme.textSecondary, fontSize: 10 }}>
          Map data by OpenStreetMap contributors
        </ThemedText>
      </View>

      <View style={[styles.legend, { bottom: insets.bottom + 100, backgroundColor: theme.backgroundDefault }]}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: HazardColors.manhole }]} />
          <ThemedText type="small" style={{ color: theme.textSecondary }}>Manhole</ThemedText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: HazardColors.drain }]} />
          <ThemedText type="small" style={{ color: theme.textSecondary }}>Drain</ThemedText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: HazardColors.resolved, opacity: 0.7 }]} />
          <ThemedText type="small" style={{ color: theme.textSecondary }}>Resolved</ThemedText>
        </View>
      </View>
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
  map: {
    flex: 1,
  },
  mapLoading: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  filterContainer: {
    position: "absolute",
    left: Spacing.md,
    right: Spacing.md,
    flexDirection: "row",
    borderRadius: 12,
    padding: Spacing.xs,
    zIndex: 1000,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  filterButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: "center",
    borderRadius: 8,
  },
  statsContainer: {
    position: "absolute",
    left: Spacing.md,
    right: Spacing.md,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    padding: Spacing.sm,
    zIndex: 1000,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
  },
  statDivider: {
    width: 1,
    height: 20,
  },
  legend: {
    position: "absolute",
    left: Spacing.md,
    flexDirection: "row",
    borderRadius: 10,
    padding: Spacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 4,
  },
  attribution: {
    position: "absolute",
    right: Spacing.md,
    backgroundColor: "rgba(255,255,255,0.8)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
  },
});
