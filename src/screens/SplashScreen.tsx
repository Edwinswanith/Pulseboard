import React, { useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../navigation/types";

export function SplashScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList, "Splash">>();

  useEffect(() => {
    navigation.replace("Login");
  }, [navigation]);

  return null;
}
