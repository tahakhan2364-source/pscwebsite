export const textSizes = [
  { id: "normal", label: "Normal text", scale: 1 },
  { id: "large", label: "Large text", scale: 1.125 },
  { id: "larger", label: "Larger text", scale: 1.25 },
] as const
export type TextSizeId = (typeof textSizes)[number]["id"]

export function readTextSize(): TextSizeId {
  try {
    const saved = localStorage.getItem("text-size")
    return textSizes.find((t) => t.id === saved)?.id ?? "normal"
  } catch { return "normal" }
}
export function applyTextSize(id: TextSizeId) {
  const root = document.documentElement
  root.style.setProperty("--text-scale", String(textSizes.find((t) => t.id === id)!.scale))
  root.dataset.text = id
  try { localStorage.setItem("text-size", id) } catch { /* storage can be blocked; the size then lasts for this visit */ }
}
