export interface Score {
    id: string
    userId: string
    playerName: string
    score: number
    note: string
    coins?: number
    favorite?: boolean
    hidden?: boolean
    photo?: string
    createdAt: string
}
