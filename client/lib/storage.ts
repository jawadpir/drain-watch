import AsyncStorage from "@react-native-async-storage/async-storage";
import { HazardReport, UserProfile, Alert, Complaint, TeamMember, AreaLocation, ReportStatus, StatusChange, ResolutionPhoto } from "./types";

export type { Complaint };

const REPORTS_KEY = "@safedrains_reports";
const USER_KEY = "@safedrains_user";
const ALERTS_KEY = "@safedrains_alerts";
const COMPLAINTS_KEY = "@safedrains_complaints";
const TEAM_MEMBERS_KEY = "@safedrains_team";
const TEAM_SESSION_KEY = "@safedrains_team_session";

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

export async function resetTeamData(): Promise<void> {
  try {
    await AsyncStorage.removeItem(TEAM_MEMBERS_KEY);
    await AsyncStorage.removeItem(TEAM_SESSION_KEY);
  } catch (error) {
    console.error("Error resetting team data:", error);
  }
}

export const AREA_LOCATIONS: AreaLocation[] = [
  { code: "wazirabad", name: "Wazirabad", latitude: 32.4419, longitude: 74.1268 },
  { code: "ghakkar", name: "Ghakkar Mandi", latitude: 32.4057, longitude: 74.1035 },
  { code: "alipur_chattah", name: "Alipur Chattah", latitude: 32.5285, longitude: 74.1692 },
];

export async function getComplaints(): Promise<Complaint[]> {
  try {
    const data = await AsyncStorage.getItem(COMPLAINTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting complaints:", error);
    return [];
  }
}

export async function saveComplaint(complaint: Omit<Complaint, "id" | "createdAt" | "status">): Promise<Complaint> {
  try {
    const complaints = await getComplaints();
    const newComplaint: Complaint = {
      ...complaint,
      id: generateId(),
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    complaints.unshift(newComplaint);
    await AsyncStorage.setItem(COMPLAINTS_KEY, JSON.stringify(complaints));
    return newComplaint;
  } catch (error) {
    console.error("Error saving complaint:", error);
    throw error;
  }
}

export async function getTeamMembers(): Promise<TeamMember[]> {
  try {
    const data = await AsyncStorage.getItem(TEAM_MEMBERS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error getting team members:", error);
    return [];
  }
}

export async function saveTeamMember(member: Omit<TeamMember, "id" | "createdAt" | "reportsSubmitted" | "verificationsCount">): Promise<TeamMember> {
  try {
    const members = await getTeamMembers();
    const newMember: TeamMember = {
      ...member,
      id: generateId(),
      reportsSubmitted: 0,
      verificationsCount: 0,
      createdAt: new Date().toISOString(),
    };
    members.push(newMember);
    await AsyncStorage.setItem(TEAM_MEMBERS_KEY, JSON.stringify(members));
    return newMember;
  } catch (error) {
    console.error("Error saving team member:", error);
    throw error;
  }
}

export async function getTeamSession(): Promise<TeamMember | null> {
  try {
    const data = await AsyncStorage.getItem(TEAM_SESSION_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error("Error getting team session:", error);
    return null;
  }
}

export async function teamLogin(phone: string): Promise<TeamMember | null> {
  try {
    const members = await getTeamMembers();
    const normalizedPhone = phone.replace(/[-\s]/g, "");
    const member = members.find(m => m.phone.replace(/[-\s]/g, "") === normalizedPhone && m.isActive);
    if (member) {
      await AsyncStorage.setItem(TEAM_SESSION_KEY, JSON.stringify(member));
      return member;
    }
    return null;
  } catch (error) {
    console.error("Error logging in team member:", error);
    return null;
  }
}

export async function teamLogout(): Promise<void> {
  try {
    await AsyncStorage.removeItem(TEAM_SESSION_KEY);
  } catch (error) {
    console.error("Error logging out:", error);
  }
}

export async function updateReportStatus(
  reportId: string,
  newStatus: ReportStatus,
  updatedBy: TeamMember,
  note?: string,
  resolutionPhotos?: ResolutionPhoto[]
): Promise<HazardReport | null> {
  try {
    const reports = await getReports();
    const index = reports.findIndex(r => r.id === reportId);
    if (index === -1) return null;

    const report = reports[index];
    const statusChange: StatusChange = {
      fromStatus: report.status,
      toStatus: newStatus,
      changedBy: updatedBy.id,
      changedByName: updatedBy.name,
      note,
      photos: resolutionPhotos?.map(p => p.uri),
      timestamp: new Date().toISOString(),
    };

    reports[index] = {
      ...report,
      status: newStatus,
      updatedAt: new Date().toISOString(),
      statusHistory: [...(report.statusHistory || []), statusChange],
      ...(newStatus === "resolved" && resolutionPhotos ? { resolutionPhotos } : {}),
      ...(newStatus === "resolved" && note ? { resolutionNote: note } : {}),
    };

    await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(reports));

    const alertMessage = newStatus === "resolved" 
      ? `Great news! The hazard at ${report.address} has been resolved.`
      : newStatus === "inProgress"
      ? `Action is being taken on the hazard at ${report.address}.`
      : `The hazard at ${report.address} has been verified.`;

    await saveAlert({
      reportId: report.id,
      type: newStatus === "resolved" ? "resolved" : "update",
      message: alertMessage,
    });

    return reports[index];
  } catch (error) {
    console.error("Error updating report status:", error);
    return null;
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
      latitude: 32.4057,
      longitude: 74.1035,
      address: "GT Road, Ghakkar Mandi",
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
      latitude: 32.5285,
      longitude: 74.1692,
      address: "Main Road, Alipur Chattah",
      description: "Broken manhole cover near market. Authorities notified.",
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
    {
      id: "mock5",
      type: "manhole",
      status: "reported",
      latitude: 32.4065,
      longitude: 74.1020,
      address: "Railway Station Road, Ghakkar",
      description: "Missing manhole cover near railway crossing.",
      photos: [],
      severity: "high",
      reporterName: "Imran Ali",
      reporterId: "user5",
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      verificationCount: 1,
      verifiedBy: ["user1"],
    },
    {
      id: "mock6",
      type: "drain",
      status: "verified",
      latitude: 32.5295,
      longitude: 74.1680,
      address: "College Road, Alipur Chattah",
      description: "Large open drain near school. Students at risk.",
      photos: [],
      severity: "critical",
      reporterName: "Tahir Hussain",
      reporterId: "user6",
      createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      verificationCount: 7,
      verifiedBy: ["user1", "user2", "user3", "user4", "user5", "user7", "user8"],
    },
  ];

  await AsyncStorage.setItem(REPORTS_KEY, JSON.stringify(mockReports));
}
