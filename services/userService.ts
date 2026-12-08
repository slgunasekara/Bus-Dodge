import { db } from "./firebaseConfig"
import { doc, getDoc, setDoc } from "firebase/firestore"
import { UserProfile } from "@/types/user"

// publicProfiles/{uid} = a display name + a small picture. Other players see it on the leaderboard.
export const getProfile = async (uid: string): Promise<UserProfile | null> => {
  const snap = await getDoc(doc(db, "publicProfiles", uid))
  return snap.exists() ? (snap.data() as UserProfile) : null
}

export const savePhoto = async (uid: string, name: string, photo: string) => {
  await setDoc(doc(db, "publicProfiles", uid), { name, photo }, { merge: true })
}
