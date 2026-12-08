import { db, auth } from "./firebaseConfig"
import { collection, addDoc, getDocs, getDoc, doc, updateDoc, deleteDoc, query, where, orderBy, limit, documentId } from "firebase/firestore"
import { Score } from "@/types/score"

const scoresCollection = collection(db, "scores")
const toScore = (d: any): Score => ({ id: d.id, ...(d.data() as Omit<Score, "id">) })

// CREATE: called when a run ends
export const addScore = async (score: number, coins = 0): Promise<Score> => {
  const user = auth.currentUser
  if (!user) throw new Error("Not authenticated")
  const data = {
    userId: user.uid,
    playerName: (user.displayName || user.email?.split("@")[0] || "Player").slice(0, 40),   // the Firestore rule allows 40 characters
    score,
    coins,
    note: "",
    favorite: false,
    hidden: false,
    createdAt: new Date().toISOString()
  }
  const ref = await addDoc(scoresCollection, data)
  return { id: ref.id, ...data }
}

// READ: my runs (only my userId). Sorted on the phone so no Firestore index is needed.
export const getMyScores = async (): Promise<Score[]> => {
  const user = auth.currentUser
  if (!user) return []
  const snap = await getDocs(query(scoresCollection, where("userId", "==", user.uid)))
  return snap.docs.map(toScore).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// READ: ranking of players (best visible run of each player). Runs the player hid are skipped.
export const getLeaderboard = async (): Promise<{ top: Score[]; me: { rank: number; score: number } | null }> => {
  const snap = await getDocs(query(scoresCollection, orderBy("score", "desc"), limit(200)))
  const best = new Map<string, Score>()
  snap.docs.map(toScore).filter((s) => !s.hidden).forEach((s) => { if (!best.has(s.userId)) best.set(s.userId, s) })
  const ranked = [...best.values()]
  const idx = ranked.findIndex((s) => s.userId === auth.currentUser?.uid)
  const top = ranked.slice(0, 10)
  // profile pictures of the top players, with ONE query
  if (top.length) {
    const users = await getDocs(query(collection(db, "publicProfiles"), where(documentId(), "in", top.map((s) => s.userId))))
    const photos = new Map(users.docs.map((u) => [u.id, u.data().photo as string | undefined]))
    top.forEach((s) => { s.photo = photos.get(s.userId) })
  }
  return { top, me: idx >= 0 ? { rank: idx + 1, score: ranked[idx].score } : null }
}

// UPDATE: edit the note of my own run
export const updateScoreNote = async (id: string, note: string) => {
  const user = auth.currentUser
  if (!user) return
  const ref = doc(db, "scores", id)
  const snap = await getDoc(ref)
  if (!snap.exists() || snap.data().userId !== user.uid) return
  await updateDoc(ref, { note: note.slice(0, 60) })
}

// DELETE: remove my own run
export const deleteScore = async (id: string) => {
  const user = auth.currentUser
  if (!user) return
  const ref = doc(db, "scores", id)
  const snap = await getDoc(ref)
  if (!snap.exists() || snap.data().userId !== user.uid) return
  await deleteDoc(ref)
}

// UPDATE: star a run / hide it from the leaderboard (owner only, like the article favorite + visibility toggles)
const toggleOwnFlag = async (id: string, field: "favorite" | "hidden", value: boolean) => {
  const user = auth.currentUser
  if (!user) return
  const ref = doc(db, "scores", id)
  const snap = await getDoc(ref)
  if (!snap.exists() || snap.data().userId !== user.uid) return
  await updateDoc(ref, { [field]: value })
}
export const setFavorite = (id: string, value: boolean) => toggleOwnFlag(id, "favorite", value)
export const setHidden = (id: string, value: boolean) => toggleOwnFlag(id, "hidden", value)
