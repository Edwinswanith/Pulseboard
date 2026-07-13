import { NavigatorScreenParams } from "@react-navigation/native";

export type AuthStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  PrivacyPolicy: undefined;
  ContentRights: undefined;
};

export type OnboardingStackParamList = {
  Onboarding: undefined;
};

export type HistoryStackParamList = {
  HistoryList: undefined;
  DayDetail: { date: string };
};

export type MainTabParamList = {
  Home: undefined;
  Heart: undefined;
  Activity: NavigatorScreenParams<HistoryStackParamList> | undefined;
  Profile: undefined;
};

export type MainStackParamList = {
  Tabs: undefined;
  ConnectDevice: undefined;
};
