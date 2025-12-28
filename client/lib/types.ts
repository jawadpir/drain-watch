export type HazardType = "manhole" | "drain";

export type ReportStatus = "reported" | "verified" | "inProgress" | "resolved";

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
