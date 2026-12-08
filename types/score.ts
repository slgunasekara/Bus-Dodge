export interface Score {
  id: string
  userId: string
  playerName: string
  score: number
  note: string
  coins?: number
  favorite?: boolean   // starred by the player
  hidden?: boolean     // hidden from the leaderboard by the player
  photo?: string       // filled in for the leaderboard only
  createdAt: string
}
