//@ts-ignore
import { getReactNativePersistence } from "@firebase/auth/dist/rn/index.js";

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { initializeAuth } from "firebase/auth";

import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

import { API_KEY, APP_ID, AUTH_DOMAIN, MEASUREMENT_ID, MESSAGING_SENDER_ID, STORAGE_BUCKET } from "@env";

const apiKey = API_KEY;
const authDomain = AUTH_DOMAIN;
const storageBucket = STORAGE_BUCKET;
const messagingSenderId = MESSAGING_SENDER_ID;
const appId = APP_ID;
const measurementId = MEASUREMENT_ID;

const firebaseConfig = {
  apiKey,
  authDomain,
  projectId: "go-transit-tcc",
  storageBucket,
  messagingSenderId,
  appId,
  measurementId,
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});
