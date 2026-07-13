import { LinkingOptions } from "@react-navigation/native";
import * as Linking from "expo-linking";

// Root tree shape changes with auth phase (AuthStack | OnboardingStack | MainTabs), so there's
// no single unified param list to type this against — `any` is the pragmatic choice here.
export const linking: LinkingOptions<any> = {
  prefixes: [Linking.createURL("/"), "healthdashboard://"],
  config: {
    screens: {
      Splash: "splash",
      Login: "login",
      Register: "register",
      PrivacyPolicy: "privacy",
      ContentRights: "content-rights",
      Onboarding: "onboarding",
      Tabs: {
        screens: {
          Home: "home",
          Heart: "heart",
          Activity: {
            screens: {
              HistoryList: "activity",
              DayDetail: "activity/:date"
            }
          },
          Profile: "profile"
        }
      }
    }
  }
};
