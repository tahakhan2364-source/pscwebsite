import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"
import { useLocation } from "react-router"
import { dhoksharfaData } from "./data/dhoksharfa"
import { asset, publicFile } from "./data/helpers"
import { mainData } from "./data/main"
import type { SchoolData, SectionName } from "./data/types"
import { photos, school, type SchoolPhoto } from "./site"

const env = import.meta.env
const API = "https://thesoftschool.com/api/public/website"
const facebook = "https://www.facebook.com/share/15rXAwd2bP/"

export type Campus = {
  id: string
  /** Start of this campus's web addresses. The Main Campus has none. */
  base: string
  name: string
  schoolId: string
  publicKey: string
  live: boolean
  data: SchoolData
  /** Used when the campus has no second number in its contact details. */
  whatsappNumber: string
  facebook: string
  /** Leave out for a campus with no TikTok page. */
  tiktok?: string
  map: string
  /** These details are not in SoftSchool, so they are kept here. */
  admissionFee: number
  feeNote: string
  stagePhotos: Record<string, SchoolPhoto>
}
const connect = (schoolId = "", publicKey = "") => ({ schoolId, publicKey, live: env.VITE_DATA === "live" && !!schoolId && !!publicKey })

export const campuses: Campus[] = [
  {
    id: "main", base: "", name: "Main Campus", data: mainData, whatsappNumber: "0336 5750744", facebook,
    ...connect(env.VITE_MAIN_SCHOOL_ID, env.VITE_MAIN_PUBLIC_KEY),
    map: "Precedent School and College Attock", admissionFee: 5000,
    feeNote: "Confirm current amounts with the office before paying.",
    stagePhotos: { foundational: photos.playground, school: photos.classroom },
  },
  {
    id: "dhoksharfa", base: "/dhoksharfa", name: "Dhok Sharfa Branch", data: dhoksharfaData, whatsappNumber: "0336 5750744", facebook,
    // TODO: put the branch's own TikTok page here. Until then the button opens a TikTok search for the school.
    tiktok: "https://www.tiktok.com/search?q=Precedent%20School%20Attock",
    ...connect(env.VITE_DHOKSHARFA_SCHOOL_ID, env.VITE_DHOKSHARFA_PUBLIC_KEY),
    map: "Attock, Punjab, Pakistan", admissionFee: 4000,
    feeNote: "Confirm current amounts with the branch office before paying.",
    stagePhotos: { foundational: photos.branchPlay, school: photos.branchStudents },
  },
]

const Context = createContext<Campus>(campuses[0])
const inside = (pathname: string, base: string) => base !== "" && (pathname === base || pathname.startsWith(`${base}/`))

export function CampusProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  return <Context value={campuses.find((c) => inside(pathname, c.base)) ?? campuses[0]}>{children}</Context>
}
export const useCampus = () => useContext(Context)

/** The current address without the campus part: "/dhoksharfa/about" becomes "/about". */
export function usePath() {
  const { base } = useCampus()
  const path = useLocation().pathname.slice(base.length)
  return path.replace(/\/+$/, "") || "/"
}
export const campusPath = (campus: Campus, path: string) => (path === "/" ? campus.base || "/" : campus.base + path)
export const fullName = (campus: Campus) => (campus.base ? `${school}, ${campus.name}` : school)

/** Turns a SoftSchool picture or PDF file name into a link. */
export function fileUrl(campus: Campus, kind: "images" | "files", file: string) {
  if (!file) return ""
  if (/^https:\/\//.test(file)) return file
  if (campus.live) return `${API}/${campus.schoolId}/${kind}/${encodeURIComponent(file)}`
  return kind === "images" ? asset(file) : publicFile(`files/${file}`)
}

// Each section is asked for once, when a page first needs it, and kept for ten minutes.
const KEEP = 10 * 60 * 1000
const cache = new Map<string, { at: number; value: unknown }>()
const pending = new Map<string, Promise<unknown>>()
const cached = (key: string) => {
  const hit = cache.get(key)
  return hit && Date.now() - hit.at < KEEP ? hit.value : undefined
}

function request(campus: Campus, name: SectionName) {
  const key = `${campus.id}/${name}`
  const running = pending.get(key)
  if (running) return running
  const direct = name === "stats" || name === "classes" || name === "email"
  const job = fetch(`${API}/${campus.schoolId}/${direct ? name : `sections/${name}`}`, { headers: { "X-Public-Key": campus.publicKey }, signal: AbortSignal.timeout(15000) })
    .then(async (res) => {
      if (!res.ok) throw new Error(`SoftSchool answered ${res.status} for "${name}" (${campus.name}).${res.status === 401 ? " Check the public key." : res.status === 403 ? " Add this website's address in SoftSchool, or turn the API on." : ""}`)
      const answer = await res.json()
      const value = direct ? answer : answer.data
      cache.set(key, { at: Date.now(), value: value ?? null })
      return value ?? null
    })
    .finally(() => pending.delete(key))
  pending.set(key, job)
  return job
}

// The school does not run first or second year, so those classes are left out even if SoftSchool lists them.
const collegeClass = /(first|second|1st|2nd|11th|12th)\s*year|\bf\.?\s?sc\b|\bics\b|\bi\.?com\b|\bf\.?a\b|\b(11|12|xi|xii)(th)?\b/i
function tidy<N extends SectionName>(name: N, value: SchoolData[N] | null): SchoolData[N] | null {
  if (name !== "classes" || !value) return value
  const { classes = [] } = value as SchoolData["classes"]
  return { classes: classes.filter((c) => !collegeClass.test(c.className)) } as SchoolData[N]
}

export type Loaded<T> = { status: "ready"; data: T } | { status: "loading" | "error"; data?: undefined }

/** Reads one section for the current campus, from sample content or from SoftSchool. */
export function useSection<N extends SectionName>(name: N): Loaded<SchoolData[N] | null> & { retry: () => void } {
  const campus = useCampus()
  const key = `${campus.id}/${name}`
  const [state, setState] = useState<{ key: string; value?: unknown; failed?: boolean }>({ key })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!campus.live || cached(key) !== undefined) return
    let current = true
    setState({ key })
    request(campus, name).then((value) => current && setState({ key, value }), (error) => {
      console.warn(error)
      if (current) setState({ key, failed: true })
    })
    return () => { current = false }
  }, [campus, name, key, attempt])
  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  if (!campus.live) return { status: "ready", data: tidy(name, campus.data[name]), retry }
  const value = (state.key === key ? state.value : undefined) ?? cached(key)
  if (value !== undefined) return { status: "ready", data: tidy(name, value as SchoolData[N] | null), retry }
  if (state.key === key && state.value === null) return { status: "ready", data: null, retry }
  return { status: state.key === key && state.failed ? "error" : "loading", retry }
}

export const telephone = (number: string) => `tel:${number.replace(/[^\d+]/g, "").replace(/^0/, "+92")}`

/** Contact details, with the campus's saved details standing in until SoftSchool answers. */
export function useContact() {
  const campus = useCampus()
  const contact = useSection("contact").data
  const email = useSection("email").data?.email || campus.data.email.email
  const phones = (contact?.phones ?? []).map((p) => p.number).filter(Boolean)
  const numbers = phones.length ? phones : campus.data.contact.phones.map((p) => p.number)
  // The second number is the school's WhatsApp number, as long as it is a mobile.
  const isMobile = (n = "") => /^(\+?92|0)3\d{9}$/.test(n.replace(/[^\d+]/g, ""))
  const whatsappNumber = isMobile(numbers[1]) ? numbers[1] : campus.whatsappNumber
  const calls = numbers.filter((n, i) => i === 0 || n !== whatsappNumber)
  return {
    phones: calls, whatsappNumber, phone: numbers[0], phoneHref: telephone(numbers[0]), email,
    address: contact?.address || campus.data.contact.address,
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(campus.map)}`,
    mapEmbed: `https://www.google.com/maps?q=${encodeURIComponent(campus.map)}&z=15&output=embed`,
    whatsapp: (message = "") => `https://wa.me/${whatsappNumber.replace(/\D/g, "").replace(/^0/, "92")}?text=${encodeURIComponent(`Assalam o Alaikum. (${campus.name}) ${message}`.trim())}`,
  }
}

export const formatDate = (date: string, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) => {
  const parsed = new Date(`${date}T00:00:00`)
  return Number.isNaN(parsed.getTime()) ? date : new Intl.DateTimeFormat("en-GB", options).format(parsed)
}
export function isUpcoming(event: { status: string; date: string }, live: boolean) {
  return live ? event.status !== "completed" : new Date(`${event.date}T23:59:59`) >= new Date()
}
