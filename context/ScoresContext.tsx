import React, {createContext, useCallback, useEffect, useMemo, useState, ReactNode} from 'react'
import {useAuth} from '@/hooks/useAuth'
import {Score} from '@/types/score'
import {
    addScore,
    getMyScores,
    getLeaderboard,
    updateScoreNote,
    deleteScore,
    setFavorite,
    setHidden
} from '@/services/scoreService'
import {friendlyError} from '@/utils/errors'

interface ScoresContextType {
    myScores: Score[];
    leaderboard: Score[];
    myRank: { rank: number; score: number } | null;
    bestScore: number;
    loading: boolean;
    error: string | null
    fetchMyScores: () => Promise<void>;
    fetchLeaderboard: () => Promise<void>
    createScore: (score: number, coins?: number) => Promise<void>
    updateNote: (id: string, note: string) => Promise<void>
    removeScore: (id: string) => Promise<void>
    toggleFavorite: (s: Score) => Promise<void>
    toggleHidden: (s: Score) => Promise<void>
}

export const ScoresContext = createContext<ScoresContextType>(null!)

export const ScoresProvider = ({children}: { children: ReactNode }) => {
    const [myScores, setMy] = useState<Score[]>([])
    const [leaderboard, setBoard] = useState<Score[]>([])
    const [myRank, setRank] = useState<{ rank: number; score: number } | null>(null)
    const {user} = useAuth()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        setMy([]);
        setBoard([]);
        setRank(null);
        setError(null)
    }, [user?.uid])

    const run = useCallback(async (fn: () => Promise<void>, rethrow = false) => {
        setLoading(true);
        setError(null)
        try {
            await fn()
        } catch (e) {
            setError(friendlyError(e));
            if (rethrow) throw e
        } finally {
            setLoading(false)
        }
    }, [])

    const fetchMyScores = useCallback(() => run(async () => setMy(await getMyScores())), [run])
    const fetchLeaderboard = useCallback(() => run(async () => {
        const r = await getLeaderboard();
        setBoard(r.top);
        setRank(r.me)
    }), [run])
    const createScore = useCallback((s: number, coins = 0) => run(async () => {
        const n = await addScore(s, coins);
        setMy(l => [n, ...l])
    }, true), [run])
    const updateNote = useCallback((id: string, note: string) => run(async () => {
        await updateScoreNote(id, note);
        setMy(l => l.map(x => (x.id === id ? {...x, note} : x)))
    }), [run])
    const removeScore = useCallback((id: string) => run(async () => {
        await deleteScore(id);
        setMy(l => l.filter(x => x.id !== id))
    }), [run])

    const toggleFavorite = useCallback((s: Score) => run(async () => {
        await setFavorite(s.id, !s.favorite);
        setMy(l => l.map(x => (x.id === s.id ? {...x, favorite: !s.favorite} : x)))
    }), [run])
    const toggleHidden = useCallback((s: Score) => run(async () => {
        await setHidden(s.id, !s.hidden);
        setMy(l => l.map(x => (x.id === s.id ? {...x, hidden: !s.hidden} : x)))
    }), [run])

    const bestScore = useMemo(() => Math.max(0, ...myScores.map(s => s.score)), [myScores])
    const value = useMemo(() => ({
            myScores,
            leaderboard,
            myRank,
            bestScore,
            loading,
            error,
            fetchMyScores,
            fetchLeaderboard,
            createScore,
            updateNote,
            removeScore,
            toggleFavorite,
            toggleHidden
        }),
        [myScores, leaderboard, myRank, bestScore, loading, error, fetchMyScores, fetchLeaderboard, createScore, updateNote, removeScore, toggleFavorite, toggleHidden])
    return <ScoresContext.Provider value={value}>{children}</ScoresContext.Provider>
}
