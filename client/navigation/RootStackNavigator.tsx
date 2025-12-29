import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import CreateReportScreen from "@/screens/CreateReportScreen";
import ReportDetailScreen from "@/screens/ReportDetailScreen";
import ContactScreen from "@/screens/ContactScreen";
import TeamScreen from "@/screens/TeamScreen";
import TeamLoginScreen from "@/screens/TeamLoginScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type RootStackParamList = {
  Main: undefined;
  CreateReport: undefined;
  ReportDetail: { reportId: string };
  Contact: undefined;
  Team: undefined;
  TeamLogin: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions({ transparent: false });

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CreateReport"
        component={CreateReportScreen}
        options={{
          presentation: "modal",
          headerTitle: "Report Hazard",
        }}
      />
      <Stack.Screen
        name="ReportDetail"
        component={ReportDetailScreen}
        options={{
          presentation: "modal",
          headerTitle: "Hazard Details",
        }}
      />
      <Stack.Screen
        name="Contact"
        component={ContactScreen}
        options={{
          presentation: "modal",
          headerTitle: "Contact & Feedback",
        }}
      />
      <Stack.Screen
        name="Team"
        component={TeamScreen}
        options={{
          presentation: "modal",
          headerTitle: "Dedicated Team",
        }}
      />
      <Stack.Screen
        name="TeamLogin"
        component={TeamLoginScreen}
        options={{
          presentation: "modal",
          headerTitle: "Team Login",
        }}
      />
    </Stack.Navigator>
  );
}
