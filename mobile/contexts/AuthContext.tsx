import { auth } from "@/config/firebase";
import { clearAsyncStorage } from "@/services/localStorageService";
import { onAuthStateChanged, User, signOut as signOutFirebase } from "firebase/auth";

import React, { createContext, useState, useEffect, useMemo } from "react";
import { ContextProps } from "./contextTypes";

export interface AuthContextType {
  authenticated: boolean;
  loading: boolean;
  user: User | null;
  signOut: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<ContextProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const signOut = async () => {
    await clearAsyncStorage();
    await signOutFirebase(auth);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const authenticated = useMemo(() => {
    return !!user;
  }, [user]);

  return <AuthContext.Provider value={{ authenticated, loading, signOut, user }}>{children}</AuthContext.Provider>;
};
