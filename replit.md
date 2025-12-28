# SafeDrains - Civic Safety Monitoring App

## Overview
SafeDrains is a community-driven safety app for Wazirabad district, Pakistan. It enables residents to report, monitor, and track uncovered manholes and open drains to prevent accidents and save lives.

## Project Structure

### Client (Expo/React Native)
```
client/
├── components/           # Reusable UI components
│   ├── AlertCard.tsx     # Alert notification card
│   ├── Button.tsx        # Primary button component
│   ├── Card.tsx          # Base card component
│   ├── ErrorBoundary.tsx # App error boundary
│   ├── ErrorFallback.tsx # Error UI component
│   ├── HazardCard.tsx    # Hazard report card
│   ├── HeaderTitle.tsx   # App header with logo
│   ├── KeyboardAwareScrollViewCompat.tsx
│   ├── SeverityBadge.tsx # Severity level badge
│   ├── Spacer.tsx        # Layout spacer
│   ├── StatCard.tsx      # Statistics display card
│   ├── StatusBadge.tsx   # Report status badge
│   ├── ThemedText.tsx    # Themed text component
│   └── ThemedView.tsx    # Themed view component
├── constants/
│   └── theme.ts          # Design system tokens
├── hooks/                # Custom React hooks
├── lib/
│   ├── query-client.ts   # React Query setup
│   ├── storage.ts        # AsyncStorage utilities
│   └── types.ts          # TypeScript types
├── navigation/
│   ├── MainTabNavigator.tsx  # Bottom tab navigation
│   └── RootStackNavigator.tsx # Root stack navigation
├── screens/
│   ├── AlertsScreen.tsx      # Safety alerts list
│   ├── CreateReportScreen.tsx # Report hazard form
│   ├── MapScreen.tsx         # Map view with markers
│   ├── ProfileScreen.tsx     # User profile & stats
│   ├── ReportDetailScreen.tsx # Report detail view
│   └── ReportsScreen.tsx     # User's reports list
└── App.tsx               # App entry point
```

### Server (Express)
```
server/
├── index.ts              # Server entry point
├── routes.ts             # API routes
├── storage.ts            # Data storage interface
└── templates/
    └── landing-page.html # Static landing page
```

## Key Features

### MVP Features (Current)
1. **Map View** - Real-time map showing all reported hazards with color-coded markers
2. **Report Hazards** - Create reports with camera/gallery photos, location detection, and severity levels
3. **My Reports** - Track status of submitted reports (Reported, Verified, In Progress, Resolved)
4. **Safety Alerts** - Receive alerts about nearby hazards and community updates
5. **Profile & Stats** - View impact score, reports submitted, and verifications

### Data Persistence
- Uses AsyncStorage for local data persistence
- Mock data initialized on first launch for demo purposes
- User profile, reports, and alerts stored locally

## Design System

### Colors
- **Primary Red**: #DC2626 (danger/urgent)
- **Primary Orange**: #EA580C (warning/open drains)
- **Primary Green**: #16A34A (resolved/safe)
- **Primary Blue**: #2563EB (information)

### Hazard Types
- **Manhole** (red markers) - Uncovered manholes
- **Drain** (orange markers) - Open drains

### Report Status Flow
1. Reported → 2. Verified → 3. In Progress → 4. Resolved

## Navigation Structure
- **Bottom Tab Bar** with 4 tabs: Map, Reports, Alerts, Profile
- **Floating Action Button** (FAB) for quick hazard reporting
- **Modal Screens** for Create Report and Report Detail

## Development Notes

### Running the App
- The Expo app runs on port 8081
- The Express backend runs on port 5000
- Use QR code from Replit URL bar to test on Expo Go

### Permissions Required
- Camera (for taking photos of hazards)
- Location (for detecting hazard location)
- Photo Library (for selecting existing photos)

### Key Dependencies
- `react-native-maps` - Map display
- `expo-location` - GPS location services
- `expo-image-picker` - Camera and gallery access
- `expo-haptics` - Touch feedback
- `@react-native-async-storage/async-storage` - Local data persistence

## User Preferences
- Language: English (Urdu support planned for future)
- Dark mode: Follows system preference
- Notifications: Configurable in profile settings
