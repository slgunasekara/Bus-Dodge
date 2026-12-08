import { User } from "firebase/auth"

export interface AppUser extends User {
  fullName?: string
}

// the Firestore document publicProfiles/{uid}
export interface UserProfile {
  name?: string
  photo?: string        // small profile picture as a data URI
}
