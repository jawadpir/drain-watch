export type HazardType = "manhole" | "drain";

export type ReportStatus = "reported" | "verified" | "inProgress" | "resolved";

export interface StatusChange {
  fromStatus: ReportStatus;
  toStatus: ReportStatus;
  changedBy: string;
  changedByName: string;
  note?: string;
  photos?: string[];
  timestamp: string;
}

export interface ResolutionPhoto {
  uri: string;
  latitude: number;
  longitude: number;
  timestamp: string;
}

export interface HazardReport {
  id: string;
  type: HazardType;
  status: ReportStatus;
  latitude: number;
  longitude: number;
  address: string;
  description: string;
  photos: string[];
  severity: "low" | "medium" | "high" | "critical";
  reporterName: string;
  reporterId: string;
  createdAt: string;
  updatedAt: string;
  verificationCount: number;
  verifiedBy: string[];
  statusHistory?: StatusChange[];
  resolutionPhotos?: ResolutionPhoto[];
  resolutionNote?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  reportsSubmitted: number;
  reportsVerified: number;
  impactScore: number;
}

export interface Alert {
  id: string;
  reportId: string;
  type: "proximity" | "update" | "resolved";
  message: string;
  distance?: number;
  createdAt: string;
  read: boolean;
}

export type ComplaintType = "app_issue" | "suggestion" | "hazard_followup" | "general";

export interface Complaint {
  id: string;
  name: string;
  phone: string;
  type: ComplaintType;
  message: string;
  status: "pending" | "reviewed" | "resolved";
  createdAt: string;
}

export type TeamMemberRole = "field_reporter" | "verifier" | "supervisor";

export interface TeamMember {
  id: string;
  name: string;
  phone: string;
  role: TeamMemberRole;
  area: "wazirabad" | "ghakkar" | "alipur_chattah";
  reportsSubmitted: number;
  verificationsCount: number;
  isActive: boolean;
  createdAt: string;
}

export type AreaCode = "wazirabad" | "ghakkar" | "alipur_chattah";

export interface AreaLocation {
  code: AreaCode;
  name: string;
  latitude: number;
  longitude: number;
}
