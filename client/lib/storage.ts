import AsyncStorage from "@react-native-async-storage/async-storage";
import { HazardReport, UserProfile, Alert } from "./types";

const REPORTS_KEY = "@safedrains_reports";
const USER_KEY = "@safedrains_user";
const ALERTS_KEY = "@safedrains_alerts";

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export async function getReports(): Promise<HazardReport[]> {
  try {
    const data = await AsyncStorage.getItem(REPORTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting reports:", error);
    return [];
  }
}

export async function saveReport(report: Omit<HazardReport, "id" | "createdAt" | "updatedAt" | "verificationCount" | "verifiedBy">): Promise<HazardReport> {
  try {
    const reports = await getReports();
    const newReport: HazardReport = {
      ...report,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      verificationCount: 0,
      verifiedBy: [],
    };
    reports.unshift(newReport);
    await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
    
    const user = await getUser();
    if (user) {
      await saveUser({
        ...user,
        reportsSubmitted: user.reportsSubmitted + 1,
        impactScore: user.impactScore + 10,
      });
    }
    
    return newReport;
  } catch (error) {
    console.error("Error saving report:", error);
    throw error;
  }
}

export async function updateReport(id: string, updates: Partial<HazardReport>): Promise<HazardReport | null> {
  try {
    const reports = await getReports();
    const index = reports.findIndex(r => r.id === id);
    if (index === -1) return null;
    
    reports[index] = {
      ...reports[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
    return reports[index];
  } catch (error) {
    console.error("Error updating report:", error);
    return null;
  }
}

export async function verifyReport(reportId: string, userId: string): Promise<boolean> {
  try {
    const reports = await getReports();
    const report = reports.find(r => r.id === reportId);
    if (!report || report.verifiedBy.includes(userId)) return false;
    
    report.verifiedBy.push(userId);
    report.verificationCount += 1;
    
    if (report.verificationCount >= 3 && report.status === "reported") {
      report.status = "verified";
    }
    
    report.updatedAt = new Date().toISOString();
    await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
    
    const user = await getUser();
    if (user) {
      await saveUser({
        ...user,
        reportsVerified: user.reportsVerified + 1,
        impactScore: user.impactScore + 5,
      });
    }
    
    return true;
  } catch (error) {
    console.error("Error verifying report:", error);
    return false;
  }
}

export async function getUser(): Promise<UserProfile | null> {
  try {
    const data = await AsyncStorage.getItem(USER_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error("Error getting user:", error);
    return null;
  }
}

export async function saveUser(user: UserProfile): Promise<void> {
  try {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (error) {
    console.error("Error saving user:", error);
    throw error;
  }
}

export async function createDefaultUser(): Promise<UserProfile> {
  const user: UserProfile = {
    id: generateId(),
    name: "SafeDrains User",
    phone: "",
    reportsSubmitted: 0,
    reportsVerified: 0,
    impactScore: 0,
  };
  await saveUser(user);
  return user;
}

export async function getAlerts(): Promise<Alert[]> {
  try {
    const data = await AsyncStorage.getItem(ALERTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting alerts:", error);
    return [];
  }
}

export async function saveAlert(alert: Omit<Alert, "id" | "createdAt" | "read">): Promise<Alert> {
  try {
    const alerts = await getAlerts();
    const newAlert: Alert = {
      ...alert,
      id: generateId(),
      createdAt: new Date().toISOString(),
      read: false,
    };
    alerts.unshift(newAlert);
    await AsyncStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
    return newAlert;
  } catch (error) {
    console.error("Error saving alert:", error);
    throw error;
  }
}

export async function markAlertRead(alertId: string): Promise<void> {
  try {
    const alerts = await getAlerts();
    const alert = alerts.find(a => a.id === alertId);
    if (alert) {
      alert.read = true;
      await AsyncStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
    }
  } catch (error) {
    console.error("Error marking alert read:", error);
  }
}

export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([REPORTS_KEY, USER_KEY, ALERTS_KEY]);
  } catch (error) {
    console.error("Error clearing data:", error);
  }
}

export async function initializeMockData(): Promise<void> {
  const reports = await getReports();
  if (reports.length > 0) return;

  const mockReports: HazardReport[] = [
    {
      id: "mock1",
      type: "manhole",
      status: "reported",
      latitude: 32.4419,
      longitude: 74.1268,
      address: "Main Bazar, Wazirabad",
      description: "Large uncovered manhole near the main market. Very dangerous for pedestrians especially at night.",
      photos: [],
      severity: "critical",
      reporterName: "Ahmad Khan",
      reporterId: "user1",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      verificationCount: 2,
      verifiedBy: ["user2", "user3"],
    },
    {
      id: "mock2",
      type: "drain",
      status: "verified",
      latitude: 32.4398,
      longitude: 74.1289,
      address: "GT Road, Near Railway Station",
      description: "Open drain without proper covering. Children playing nearby are at risk.",
      photos: [],
      severity: "high",
      reporterName: "Fatima Bibi",
      reporterId: "user2",
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      verificationCount: 5,
      verifiedBy: ["user1", "user3", "user4", "user5", "user6"],
    },
    {
      id: "mock3",
      type: "manhole",
      status: "inProgress",
      latitude: 32.4445,
      longitude: 74.1234,
      address: "Hospital Road, Wazirabad",
      description: "Broken manhole cover near hospital entrance. Authorities notified.",
      photos: [],
      severity: "medium",
      reporterName: "Dr. Ali",
      reporterId: "user3",
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      verificationCount: 8,
      verifiedBy: ["user1", "user2", "user4", "user5", "user6", "user7", "user8", "user9"],
    },
    {
      id: "mock4",
      type: "drain",
      status: "resolved",
      latitude: 32.4380,
      longitude: 74.1300,
      address: "School Road, Wazirabad",
      description: "Previously open drain has been covered by municipal committee.",
      photos: [],
      severity: "low",
      reporterName: "Rashid Ahmed",
      reporterId: "user4",
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      verificationCount: 12,
      verifiedBy: [],
    },
  ];

  await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(mockReports));
}
