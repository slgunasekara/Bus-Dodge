import {auth} from "./firebaseConfig"
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    updateProfile,
    sendPasswordResetEmail,
    signOut,
    User
} from "firebase/auth"
import {randomBytes} from "@/utils/random"
import AsyncStorage from "@react-native-async-storage/async-storage"

export const loginUser = async (email: string, password: string) => {
    return signInWithEmailAndPassword(auth, email, password)
}

export const registerUser = async (
    fullName: string,
    email: string,
    password: string
) => {
    const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
    )
    await updateProfile(userCredential.user, {displayName: fullName})
    return userCredential.user
}

export const logoutUser = async () => {
    return signOut(auth)
}

export const updateUserProfile = async (user: User, displayName: string) => {
    await updateProfile(user, {displayName})
}

export const resetPassword = async (email: string) => {
    return sendPasswordResetEmail(auth, email)
}

// ---------------- Guest accounts ----------------
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
export const GUEST_DOMAIN = "@guest.busdodge.app"
const guestEmail = (code: string) => code.toLowerCase() + GUEST_DOMAIN

export const normalizeGuestCode = (raw: string) => raw.replace(/[^A-Za-z0-9]/g, "").toUpperCase()
export const formatGuestCode = (code: string) => code.match(/.{1,4}/g)?.join("-") ?? code


const generateGuestCode = () => {
    const limit = 256 - (256 % ALPHABET.length)
    let code = ""
    while (code.length < 12) {
        for (const b of randomBytes(24)) if (b < limit && code.length < 12) code += ALPHABET[b % ALPHABET.length]
    }
    return code
}

export const createGuest = async (): Promise<string> => {
    const code = generateGuestCode()
    const cred = await createUserWithEmailAndPassword(auth, guestEmail(code), code)
    await AsyncStorage.setItem("guestCode", code)
    try {
        await updateProfile(cred.user, {displayName: "Guest-" + code.slice(0, 4)})
    } catch {
    }
    return code
}

export const loginGuest = async (raw: string) => {
    const code = normalizeGuestCode(raw)
    if (code.length !== 12) throw {code: "guest/invalid-code"}
    try {
        await signInWithEmailAndPassword(auth, guestEmail(code), code)
    } catch (e: any) {
        if (e?.code === "auth/network-request-failed") throw e
        throw {code: "guest/not-found"}
    }
    await AsyncStorage.setItem("guestCode", code)
}
