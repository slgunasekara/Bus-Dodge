import {ScoresContext} from "@/context/ScoresContext"
import {useContext} from "react"

export const useScores = () => {
    const context = useContext(ScoresContext)
    if (!context) throw new Error("useScores must be used within a ScoresProvider")
    return context
}
