import { useId } from "react"

// A unique id for an SVG gradient. On the web the screens you left stay in the page (hidden), so two gradients with the
// same id would clash and the visible one could lose its colour. useId() gives every SVG its own id.
export const useSvgId = (name: string) => `${name}${useId().replace(/[^a-zA-Z0-9]/g, "")}`
