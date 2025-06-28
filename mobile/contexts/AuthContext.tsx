import { auth } from "@/config/firebase";
import { clearAsyncStorage } from "@/services/localStorageService";
import { getUserData } from "@/services/userService";
import { TourGuide, UserType } from "@/types/user";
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
  handleUpdateTourGuide: (tourGuide: Partial<TourGuide>) => void;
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
  const [loadingUserData, setLoadingUserData] = useState(true);
  const [userData, setUserData] = useState<UserType | null>(null);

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

  const fetchUserData = useCallback(async () => {
    if (!firebaseUser?.uid) {
      return setLoadingUserData(false);
    }

    try {
      setLoadingUserData(true);

      const userData = await getUserData(firebaseUser.uid);

      setUserData(userData);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      console.error("Error fetching user data:", message);

      setUserData(null);
    } finally {
      setLoadingUserData(false);
    }
  }, [firebaseUser?.uid]);

  useEffect(() => {
    let isMounted = true;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!isMounted) return;

      setFirebaseUser(user);
      setLoadingFirebaseUser(false);

      if (user) {
        return fetchUserData();
      }

      setUserData(null);
      setLoadingUserData(false);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [fetchUserData]);

  const handleUpdateTourGuide = useCallback(
    (tourGuide: Partial<TourGuide>) => {
      setUserData(
        (prevState) =>
          ({
            ...prevState,
            tourGuide: {
              ...prevState?.tourGuide,
              ...tourGuide,
            },
          }) as UserType,
      );
    },
    [setUserData],
  );

  const memorizedValue = useMemo(() => {
    const role = userData?.role;
    const isDriver = role === "driver";
    const isAdmin = role === "admin";
    const isUser = role === "user";

    return {
      user: firebaseUser,
      authenticated: !!firebaseUser,
      tourGuide: userData?.tourGuide ?? defaultTourGuide,
      isBlocked: userData?.blocked ?? false,
      loading: loadingFirebaseUser || loadingUserData,
      isDriver,
      isAdmin,
      isUser,
      signOut,
      handleUpdateTourGuide,
    };
  }, [
    firebaseUser,
    userData?.role,
    userData?.tourGuide,
    userData?.blocked,
    loadingFirebaseUser,
    loadingUserData,
    signOut,
    handleUpdateTourGuide,
  ]);

  return <AuthContext.Provider value={memorizedValue}>{children}</AuthContext.Provider>;
};
