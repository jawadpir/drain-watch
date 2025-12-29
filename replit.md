# SafeDrains - Civic Safety Monitoring App

## Overview
SafeDrains is a community-driven civic safety monitoring app for Wazirabad district (including Ghakkar Mandi and Alipur Chattah areas) under DC Gujranwala/Wazirabad Office. It enables residents and a dedicated 10-member team to report, monitor, and track uncovered manholes and open drains to prevent accidents and save lives.

**Developed by:** Jawad Hussain Pirzada, Assistant Commissioner Wazirabad  
**Supervision:** Naveed Ahmed, Deputy Commissioner Gujranwala/Wazirabad

## Project Structure

### Client (Expo/React Native)
```
client/
├── components/           # Reusable UI components
├── constants/
│   └── theme.ts          # Design system tokens
├── hooks/                # Custom React hooks
├── lib/
│   ├── query-client.ts   # React Query setup
│   ├── storage.ts        # AsyncStorage utilities + Team/Complaint functions
│   └── types.ts          # TypeScript types
├── navigation/
│   ├── MainTabNavigator.tsx  # Bottom tab navigation (5 tabs)
│   └── RootStackNavigator.tsx # Root stack navigation
├── screens/
│   ├── AboutScreen.tsx       # About app + official contacts
│   ├── AlertsScreen.tsx      # Safety alerts list
│   ├── ContactScreen.tsx     # Contact & feedback form
│   ├── CreateReportScreen.tsx # Report hazard form
│   ├── MapScreen.tsx         # Hazard list view
│   ├── ProfileScreen.tsx     # User profile & stats
│   ├── ReportDetailScreen.tsx # Report detail view
│   ├── ReportsScreen.tsx     # User's reports list
│   └── TeamScreen.tsx        # Dedicated team members view
└── App.tsx               # App entry point
```

### Server (Express)
```
server/
├── index.ts              # Server entry point
├── routes.ts             # API routes (includes bulk import)
└── templates/
    └── landing-page.html # Static landing page
```

## Key Features

### Current Features
1. **Hazard List View** - All reported hazards with status and details
2. **Report Hazards** - Create reports with camera/gallery photos, GPS location detection
3. **My Reports** - Track status of submitted reports
4. **Safety Alerts** - Receive alerts about nearby hazards
5. **Profile & Stats** - View impact score and contributions
6. **About Screen** - Official contacts (AC/DC offices) + emergency numbers
7. **Contact Screen** - Submit feedback and complaints
8. **Team Screen** - View 10 dedicated team members across 3 areas

### Dedicated Team System
- 10 team members assigned across Wazirabad, Ghakkar, Alipur Chattah
- Roles: Supervisor, Field Reporter, Verifier
- Separate from citizen reporters
- Team members can login via phone number to update report statuses

### Resolution Workflow
1. **Citizen Reports** - Citizens submit hazard reports with photos and GPS location
2. **Community Verification** - Other users can verify reports (3+ verifications auto-upgrades to "verified")
3. **Team Login** - Team members login via phone number at Team > Team Login
4. **Status Updates** - Logged-in team members see "Update Status" button on report details
5. **Resolution Photos Required** - When marking as "Resolved", team must upload proof photos
6. **Status History** - All status changes are tracked with timestamp, person, and notes
7. **Notifications** - Alerts are generated when status changes (visible in Alerts tab)

### Coverage Areas
- **Wazirabad** (Default: 32.4419, 74.1268)
- **Ghakkar Mandi** (32.4057, 74.1035)
- **Alipur Chattah** (32.5285, 74.1692)

## Bulk Import API (12,000 Manholes)

### Endpoint
`POST /api/reports/bulk-import`

### Request Format
```json
{
  "items": [
    {
      "type": "manhole",
      "latitude": 32.4419,
      "longitude": 74.1268,
      "address": "Main Bazar, Wazirabad",
      "description": "Manhole location imported from survey",
      "severity": "medium",
      "photoUrl": "https://example.com/photo.jpg",
      "area": "wazirabad"
    }
  ],
  "importedBy": "Survey Team"
}
```

### Data Preparation Guide
1. **Excel/CSV Format Required:**
   - Column A: Latitude (e.g., 32.4419)
   - Column B: Longitude (e.g., 74.1268)
   - Column C: Address/Location name
   - Column D: Area (wazirabad/ghakkar/alipur_chattah)
   - Column E: Photo URL (optional)

2. **Convert to JSON:**
   - Use online CSV to JSON converter
   - Or Excel with Power Query

3. **Import in Batches:**
   - Maximum 1000 items per request
   - For 12,000 manholes: 12 batches needed

### Example cURL Command
```bash
curl -X POST https://your-app-url/api/reports/bulk-import \
  -H "Content-Type: application/json" \
  -d '{"items": [...], "importedBy": "Survey Team"}'
```

## Design System

### Colors
- **Primary Red**: #DC2626 (manholes/danger)
- **Primary Orange**: #EA580C (drains/warning)
- **Primary Green**: #16A34A (resolved/safe)
- **Primary Blue**: #2563EB (information)

### Hazard Types
- **Manhole** (red) - Uncovered manholes
- **Drain** (orange) - Open drains

### Report Status Flow
1. Reported → 2. Verified → 3. In Progress → 4. Resolved

## Navigation Structure
- **Bottom Tab Bar** with 5 tabs: Map, Reports, Alerts, Profile, About
- **Floating Action Button** (FAB) for quick hazard reporting
- **Modal Screens**: Create Report, Report Detail, Contact, Team

## Official Contacts
- **DC Naveed Ahmed**: 055-9200661 (DC Office Gujranwala)
- **AC Jawad Hussain Pirzada**: 055-6601241 (AC Office Wazirabad)

## Emergency Contacts
- Rescue 1122
- Police 15
- Fire Brigade 16
- Edhi Foundation 115

## Development Notes

### Running the App
- Expo app runs on port 8081
- Express backend runs on port 5000
- Use QR code from Replit URL bar to test on Expo Go

### Permissions Required
- Camera (for taking photos of hazards)
- Location (for detecting hazard location)
- Photo Library (for selecting existing photos)

### Known Limitations
- Map view temporarily disabled due to react-native-maps version compatibility with Expo Go
- Currently showing list view instead of map

## User Preferences
- Language: English (Urdu support planned for future)
- Dark mode: Follows system preference
