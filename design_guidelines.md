# Design Guidelines: SafeDrains - Civic Safety Monitoring App

## App Overview
SafeDrains is a community-driven safety app enabling residents of Wazirabad district to report, monitor, and track uncovered manholes and open drains to prevent accidents and save lives.

## Architecture Decisions

### Authentication
**Required** - Multi-user civic reporting app
- **Primary**: Google Sign-In (widely accessible in the region)
- **Secondary**: Phone number verification (for users without Google accounts)
- **Purpose**: Accountability, report tracking, and community trust
- **Account Screen**: Includes user profile with name, phone, contribution stats (reports submitted, verified), logout, and account deletion

### Navigation Structure
**Tab Navigation** (4 tabs + Floating Action Button)

**Tab Bar Layout**:
1. **Home** (Map View) - See all reported hazards in the area
2. **Reports** - User's submitted reports and status tracking
3. **[FAB - Report Hazard]** - Central floating action button for quick reporting
4. **Alerts** - Nearby hazards and community updates
5. **Profile** - User account and app settings

## Screen Specifications

### 1. Map View (Home Tab)
**Purpose**: Real-time map showing all reported hazards in the area
**Layout**:
- Header: Transparent, with search bar for location search, filter button (right)
- Main Content: Full-screen map (Google Maps/Mapbox)
  - Custom markers for hazard types: uncovered manhole (red pin), open drain (orange pin), resolved (green checkmark)
  - Marker clusters for dense areas
- Floating Elements:
  - Current location button (bottom-right, above tab bar)
  - Legend card (top-right, shows hazard types)
  - Safe area insets: top: headerHeight + 16px, bottom: tabBarHeight + 16px

### 2. Report Detail Modal
**Purpose**: View detailed information about a specific hazard
**Layout**:
- Native modal presentation (slides up from bottom)
- Header: Non-transparent, title shows hazard type, close button (left)
- Main Content: Scrollable
  - Photo carousel (if multiple images)
  - Status badge (Reported/Verified/In Progress/Resolved)
  - Location address
  - Description
  - Reporter name and timestamp
  - Verification count (community members who confirmed)
  - Action buttons: "Verify This Report" (primary), "Get Directions"
- Safe area insets: top: 16px, bottom: insets.bottom + 16px

### 3. Create Report Screen (FAB Action)
**Purpose**: Submit new hazard report
**Layout**:
- Full-screen modal
- Header: Non-transparent, "Report Hazard" title, Cancel (left), Submit (right, disabled until valid)
- Main Content: Scrollable form
  - Photo capture/upload (required, up to 3 photos)
  - Hazard type selector (Uncovered Manhole / Open Drain)
  - Auto-detected location with map preview
  - Manual location adjustment (drag pin)
  - Description textarea (optional, "Additional details...")
  - Severity selector (Low/Medium/High/Critical)
- Safe area insets: top: 16px, bottom: insets.bottom + 16px

### 4. Reports List (Reports Tab)
**Purpose**: Track user's submitted reports and their status
**Layout**:
- Header: Non-transparent, "My Reports" title, filter button (right)
- Main Content: Scrollable list
  - Status filter tabs: All / Pending / Resolved
  - Report cards showing thumbnail, type icon, address, status, timestamp
  - Empty state: Illustration with "No reports yet. Help keep your community safe!"
- Safe area insets: top: 16px, bottom: tabBarHeight + 16px

### 5. Alerts Screen (Alerts Tab)
**Purpose**: Proximity warnings and community updates
**Layout**:
- Header: Non-transparent, "Safety Alerts" title
- Main Content: Scrollable list
  - Proximity alerts (hazards within 500m)
  - Community updates (new reports in your area)
  - Alert cards with icon, message, distance, time
  - Each alert is tappable to view on map
- Safe area insets: top: 16px, bottom: tabBarHeight + 16px

### 6. Profile Screen (Profile Tab)
**Purpose**: User account, statistics, and settings
**Layout**:
- Header: Non-transparent, "Profile" title, Settings icon (right)
- Main Content: Scrollable
  - User info card (avatar, name, phone, edit button)
  - Statistics: Reports Submitted, Verified Reports, Impact Score
  - Language preference (English/Urdu)
  - Notification settings
  - About & Help
  - Logout button
- Safe area insets: top: 16px, bottom: tabBarHeight + 16px

## Design System

### Color Palette
**Primary Colors**:
- Primary Red: #DC2626 (danger/urgent)
- Primary Orange: #EA580C (warning)
- Primary Green: #16A34A (safe/resolved)
- Primary Blue: #2563EB (information)

**Neutrals**:
- Background: #F9FAFB
- Surface: #FFFFFF
- Border: #E5E7EB
- Text Primary: #111827
- Text Secondary: #6B7280

**Status Colors**:
- Reported: #DC2626
- Verified: #F59E0B
- In Progress: #3B82F6
- Resolved: #16A34A

### Typography
**System Font** (San Francisco for iOS, Roboto for Android)
- Heading 1: 28px, Bold
- Heading 2: 20px, SemiBold
- Body: 16px, Regular
- Caption: 14px, Regular
- Button: 16px, SemiBold

### Visual Design
**Icons**: Feather icons from @expo/vector-icons
- Map marker, alert-triangle, check-circle, camera, map-pin, filter, settings

**Floating Action Button** (Report Hazard):
- Size: 64px diameter
- Background: Primary Red (#DC2626)
- Icon: White camera or plus icon
- Shadow: shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2
- Positioned center-bottom, 16px above tab bar

**Map Markers**: Custom SVG assets (generate):
- uncovered-manhole-marker.svg (red with manhole icon)
- open-drain-marker.svg (orange with drain icon)
- resolved-marker.svg (green checkmark)

**Cards**:
- Border radius: 12px
- Background: White
- Border: 1px solid #E5E7EB
- Padding: 16px
- Subtle elevation for separation

**Buttons**:
- Primary: Solid color, white text, 12px border radius
- Secondary: Outlined, colored border/text, 12px border radius
- Press feedback: Opacity 0.7

**Status Badges**:
- Pill shape (full border radius)
- Small size (8px vertical padding, 12px horizontal)
- Colored background with white text

### Critical Assets
1. **Hazard Markers** (3 SVG icons):
   - Uncovered manhole marker (red)
   - Open drain marker (orange)
   - Resolved marker (green)
2. **Empty State Illustration**: Simple line art showing safe community/covered drain
3. **Onboarding Slides** (3 screens):
   - "Report Hazards" illustration
   - "Community Monitoring" illustration
   - "Save Lives" illustration

### Accessibility
- Minimum touch target: 44x44px
- Color contrast ratio: 4.5:1 for text
- Status conveyed by icons + text (not color alone)
- Screen reader labels for all interactive elements
- Bilingual support: English and Urdu (right-to-left layout support)