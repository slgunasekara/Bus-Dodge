import { SettingsContext } from "@/context/SettingsContext"
import { useContext } from "react"

export const useSettings = () => useContext(SettingsContext)
