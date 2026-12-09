import { Platform } from "react-native"
import { initializeApp, getApps, getApp } from "firebase/app"
// @ts-ignore
import { initializeAuth, getReactNativePersistence, getAuth } from "firebase/auth"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { initializeFirestore } from "firebase/firestore"

// Firebase web app config (project: bus-dodge)
const firebaseConfig = {
  apiKey: "AIzaSyDNew6Dx3fF5m7LmNnXhz-gggWQA5lsAxw",
  authDomain: "bus-dodge.firebaseapp.com",
  projectId: "bus-dodge",
  storageBucket: "bus-dodge.firebasestorage.app",
  messagingSenderId: "671580577296",
  appId: "1:671580577296:web:1586f769111ec30f6fb495"
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

// Phone: keep the user logged in with AsyncStorage. Browser: Firebase has its own storage,
// and getReactNativePersistence does not exist there.
const createAuth = () => {
  if (Platform.OS === "web") return getAuth(app)
  try {
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })
  } catch {
    return getAuth(app)   // already initialised (happens on fast refresh)
  }
}

export const auth = createAuth()
// long polling: works on networks where Firestore's normal streaming connection times out
export const db = initializeFirestore(app, { experimentalForceLongPolling: true })
