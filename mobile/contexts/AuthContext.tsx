import React, { createContext, useCallback, useEffect, useMemo, useState } from "react";

import { auth } from "@/config/firebase";
import { clearAsyncStorage } from "@/services/localStorageService";
import { getUserData } from "@/services/userService";
import { UserType } from "@/types/user";
import { onAuthStateChanged, signOut as signOutFirebase, User } from "firebase/auth";

import { ContextProps } from "./contextTypes";

export interface AuthContextType {
  authenticated: boolean;
  loading: boolean;
  user: User | null;
  isAdmin: boolean;
  isUser: boolean;
  isDriver: boolean;
  isBlocked: boolean;
  signOut: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<ContextProps> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);

  const [loadingFirebaseUser, setLoadingFirebaseUser] = useState<boolean>(true);
  const [loadingUserData, setLoadingUserData] = useState<boolean>(true);

  const [userData, setUserData] = useState<UserType | null>(null);

  const signOut = useCallback(async () => {
    await clearAsyncStorage();
    await signOutFirebase(auth);
  }, []);

  const fetchUser = useCallback(async () => {
    if (!firebaseUser) {
      setLoadingUserData(false);
      return;
    }

    try {
      const userData = await getUserData(firebaseUser!.uid);

      setUserData(userData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingUserData(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);

      setLoadingFirebaseUser(false);

      if (user) return fetchUser();

      setUserData(null);
      setLoadingUserData(false);
    });

    return () => unsubscribe();
  }, [fetchUser]);

  const memorizedValue = useMemo(() => {
    const isDriver = userData?.role === "driver" || false;
    const isAdmin = userData?.role === "admin" || false;
    const isUser = userData?.role === "user" || false;

    const loading = loadingFirebaseUser || loadingUserData;

    return {
      user: firebaseUser,
      authenticated: !!firebaseUser,
      isBlocked: userData?.blocked || false,
      loading,
      isDriver,
      isAdmin,
      isUser,
      signOut,
    };
  }, [firebaseUser, loadingFirebaseUser, signOut, loadingUserData, userData]);

  return <AuthContext.Provider value={memorizedValue}>{children}</AuthContext.Provider>;
};
