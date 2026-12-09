import {Platform} from "react-native"
import {initializeApp, getApps, getApp} from "firebase/app"
// @ts-ignore
import {initializeAuth, getReactNativePersistence, getAuth} from "firebase/auth"
import AsyncStorage from "@react-native-async-storage/async-storage"
import {initializeFirestore} from "firebase/firestore"

const firebaseConfig = {
    apiKey: "AIzaSyDNew6Dx3fF5m7LmNnXhz-gggWQA5lsAxw",
    authDomain: "bus-dodge.firebaseapp.com",
    projectId: "bus-dodge",
    storageBucket: "bus-dodge.firebasestorage.app",
    messagingSenderId: "671580577296",
    appId: "1:671580577296:web:1586f769111ec30f6fb495"
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig)


const createAuth = () => {
    if (Platform.OS === "web") return getAuth(app)
    try {
        return initializeAuth(app, {persistence: getReactNativePersistence(AsyncStorage)})
    } catch {
        return getAuth(app)
    }
}

export const auth = createAuth()
export const db = initializeFirestore(app, {experimentalForceLongPolling: true})
