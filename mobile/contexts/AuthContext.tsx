import { auth } from "@/config/firebase";
import { clearAsyncStorage } from "@/services/localStorageService";
import { getUserData } from "@/services/userService";
import { TourGuide, UserRole } from "@/types/user";
import { useQuery } from "@tanstack/react-query";
import { onAuthStateChanged, signOut as signOutFirebase, User } from "firebase/auth";
import React, { createContext, useCallback, useEffect, useMemo, useState } from "react";
import Toast from "react-native-toast-message";
import { ContextProps } from "./contextTypes";

export type AuthContextType = {
  authenticated: boolean;
  loading: boolean;
  user: User | null;
  tourGuide: TourGuide;
  isAdmin: boolean;
  isUser: boolean;
  isDriver: boolean;
  isBlocked: boolean;
  signOut: VoidFunction;
  refetchUserData: VoidFunction;
};

export const AuthContext = createContext<AuthContextType | null>(null);

const defaultTourGuide: TourGuide = {
  userHomeTour: false,
  adminHomeTour: false,
  driverHomeTour: false,
};

export const AuthProvider: React.FC<ContextProps> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [loadingFirebaseUser, setLoadingFirebaseUser] = useState(true);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["userData", firebaseUser?.uid],
    queryFn: () => getUserData(firebaseUser?.uid ?? ""),
    enabled: !!firebaseUser?.uid,
  });

  const signOut = useCallback(async () => {
    try {
      await signOutFirebase(auth);
      await clearAsyncStorage();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      Toast.show({
        type: "error",
        text1: "Falha ao realizar logout.",
      });

      console.error("Error signing out:", message);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setLoadingFirebaseUser(false);
    });

    return () => unsubscribe();
  }, []);

  const memorizedValue = useMemo(() => {
    const isDriver = data?.role === UserRole.DRIVER;
    const isAdmin = data?.role === UserRole.ADMIN;
    const isUser = data?.role === UserRole.USER;

    return {
      user: firebaseUser,
      authenticated: !!firebaseUser,
      tourGuide: data?.tourGuide ?? defaultTourGuide,
      isBlocked: data?.blocked ?? false,
      loading: loadingFirebaseUser || isLoading,
      isDriver,
      isAdmin,
      isUser,
      signOut,
      refetchUserData: refetch,
    };
  }, [firebaseUser, loadingFirebaseUser, signOut, refetch, data, isLoading]);

  return <AuthContext.Provider value={memorizedValue}>{children}</AuthContext.Provider>;
};
