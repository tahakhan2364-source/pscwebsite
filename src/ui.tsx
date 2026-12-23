import { Fragment, useEffect, useRef, useState, type ReactNode } from "react"
import { ArrowUpRight, ChevronLeft, ChevronRight, Minus, Play, Plus, X } from "lucide-react"
import { Link, useLocation, type LinkProps } from "react-router"
import { campusPath, useCampus, useSection } from "./campus"
import type { ClassItem, SchoolData, SectionName } from "./data/types"
import { asset, rupees, type SchoolPhoto } from "./site"

export const frame = "mx-auto w-full max-w-[82.5rem] px-5 sm:px-10"
const button = "inline-flex min-h-12 items-center justify-center gap-3 rounded-lg px-5 py-3 text-sm font-semibold transition-colors"
export const inkButton = `${button} bg-brand text-white hover:bg-deep`
export const goldButton = `${button} bg-accent text-deep hover:bg-white`
export const waButton = `${button} bg-whatsapp text-white hover:bg-[#0f5f2d]`
export const lineButton = `${button} border border-brand text-brand hover:bg-white`
export const h2 = "font-display text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[1.12] font-semibold tracking-[-.015em]"
export const h3 = "font-display text-2xl leading-tight font-semibold"
export const body = "leading-7 text-muted"

/** Opens another page of the current campus. Only the content area changes; the browser never reloads. */
export function PageLink({ to, ...props }: Omit<LinkProps, "to"> & { to: string }) {
  return <Link viewTransition to={campusPath(useCampus(), to)} {...props} />
}

export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return <PageLink to={to} className="inline-flex min-h-11 items-center text-sm font-bold text-brand underline decoration-line decoration-2 underline-offset-8 hover:decoration-brand">{children}</PageLink>
}

export type PanelName = "fees" | "documents" | "contact"

/** Opens a side panel over the current page and keeps the scroll position. The address becomes ?panel=name, so it can be shared. */
export function PanelLink({ panel, className, children, onClick }: { panel: PanelName; className?: string; children: ReactNode; onClick?: () => void }) {
  const { search } = useLocation()
  const params = new URLSearchParams(search)
  params.set("panel", panel)
  return <Link to={{ search: `?${params}` }} state={{ fromPage: true }} preventScrollReset aria-haspopup="dialog" className={className} onClick={onClick}>{children}</Link>
}

export function External({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className={className}>{children}<span className="sr-only"> (opens in a new tab)</span></a>
}

export function Photo({ photo, className = "aspect-[3/2]" }: { photo: Pick<SchoolPhoto, "file" | "alt"> | { url: string; alt: string }; className?: string }) {
  const src = "url" in photo ? photo.url : asset(photo.file)
  const [failed, setFailed] = useState("")
  if (failed === src) return <div role="img" aria-label={photo.alt || "Photo unavailable"} className={`${className} grid w-full place-items-center rounded-xl bg-mist text-sm text-muted`}>Photo unavailable</div>
  return <img className={`${className} w-full rounded-xl object-cover object-[50%_25%]`} alt={photo.alt} src={src} loading="lazy" onError={() => setFailed(src)} />
}

export function PhotoFigure({ photo, className }: { photo: SchoolPhoto; className?: string }) {
  return <figure><Photo photo={photo} className={className} /><figcaption className="mt-3 text-sm text-muted">{photo.label}</figcaption></figure>
}

export type Media = { kind: "image" | "video"; src: string; label: string; alt?: string; poster?: string; embed?: string }

/** Only YouTube and Vimeo players are allowed inside the page. */
export function embedUrl(link: string) {
  try {
    const url = new URL(link)
    const host = url.hostname.replace(/^www\./, "")
    const parts = url.pathname.split("/").filter(Boolean)
    if (url.protocol !== "https:") return ""
    const youtube = host === "youtu.be" ? parts[0] : /^(m\.)?youtube(-nocookie)?\.com$/.test(host) ? url.searchParams.get("v") ?? (["embed", "shorts", "live"].includes(parts[0]) ? parts[1] : "") : ""
    if (youtube) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtube)}`
    const vimeo = host === "vimeo.com" ? parts[0] : host === "player.vimeo.com" ? parts[1] : ""
    return vimeo && /^\d+$/.test(vimeo) ? `https://player.vimeo.com/video/${vimeo}` : ""
  } catch { return "" }
}

function Stage({ item }: { item: Media }) {
  const shape = "pointer-events-auto max-h-[72dvh] min-h-0 max-w-full rounded-lg"
  if (item.kind === "image") return <img src={item.src} alt={item.alt ?? item.label} className={`${shape} object-contain`} />
  if (item.embed) return <iframe src={item.embed} title={item.label || "School video"} allow="fullscreen; picture-in-picture" allowFullScreen className={`${shape} aspect-video w-full max-w-4xl bg-black`} />
  if (/\.mp4($|\?)|^data:video/.test(item.src)) return <video src={item.src} poster={item.poster} controls autoPlay muted playsInline className={`${shape} bg-black`} />
  return <a href={/^https?:/.test(item.src) ? item.src : undefined} target="_blank" rel="noreferrer" className={`${goldButton} pointer-events-auto`}>Watch this video on its website</a>
}

/** Grid of photos and videos. Choosing one opens it full screen, with arrow keys to move between them. */
export function MediaGrid({ items, className }: { items: Media[]; className: string }) {
  const [index, setIndex] = useState<number | null>(null)
  const dialog = useDialog(index !== null)
  const last = useRef(0)
  if (index !== null) last.current = index
  const at = Math.min(last.current, items.length - 1)
  const step = (by: number) => setIndex((i) => (i === null ? null : (i + by + items.length) % items.length))
  const control = "grid size-12 place-items-center rounded-full bg-white text-deep hover:bg-accent"
  if (!items.length) return null
  return <>
    <ul className={className}>
      {items.map((item, i) => <li key={`${item.src}-${i}`}><button type="button" onClick={() => setIndex(i)} className="group block w-full text-left" aria-label={`${item.kind === "video" ? "Play video" : "Open photo"}: ${item.label || i + 1}`}>
        <span className="relative block overflow-hidden rounded-xl bg-deep">
          {item.kind === "image" ? <Photo photo={{ url: item.src, alt: "" }} className="aspect-[4/3] group-hover:brightness-90" /> : <>{item.poster ? <Photo photo={{ url: item.poster, alt: "" }} className="aspect-[4/3] opacity-80 group-hover:opacity-100" /> : <span className="block aspect-[4/3]" />}<span className="absolute inset-0 grid place-items-center"><span className="grid size-14 place-items-center rounded-full bg-accent text-deep"><Play size={24} fill="currentColor" aria-hidden="true" /></span></span></>}
        </span>
        {item.label && <span className="mt-2.5 block text-sm text-muted">{item.label}</span>}
      </button></li>)}
    </ul>
    <dialog ref={dialog} aria-label="Photo and video viewer" onClose={() => setIndex(null)} className="viewer m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-4 text-white sm:p-8"
      onKeyDown={(e) => { if ((e.target as Element).tagName === "VIDEO") return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1) }}
      onClick={(e) => { if (e.target === e.currentTarget) setIndex(null) }}>
      <div className="pointer-events-none flex h-full flex-col items-center justify-center gap-5">
        {index !== null && <Stage key={at} item={items[at]} />}
        <div className="pointer-events-auto flex w-full max-w-2xl items-center justify-between gap-4">
          <button type="button" className={control} onClick={() => step(-1)} aria-label="Previous"><ChevronLeft aria-hidden="true" /></button>
          <p role="status" className="text-center leading-6">{items[at].label}<span className="block text-sm text-accent">{at + 1} of {items.length}</span></p>
          <button type="button" className={control} onClick={() => step(1)} aria-label="Next"><ChevronRight aria-hidden="true" /></button>
        </div>
      </div>
      <button type="button" autoFocus className={`${control} absolute top-4 right-4`} onClick={() => setIndex(null)} aria-label="Close viewer"><X aria-hidden="true" /></button>
    </dialog>
  </>
}

/** Collapsible rows for details people read while scrolling. */
export function Accordion({ items }: { items: string[][] }) {
  return <div className="divide-y divide-line border-y border-line">
    {items.map(([label, text]) => <details key={label} className="group">
      <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 font-semibold hover:text-brand">{label}<Plus size={18} className="shrink-0 text-brand group-open:hidden" aria-hidden="true" /><Minus size={18} className="hidden shrink-0 text-brand group-open:block" aria-hidden="true" /></summary>
      <p className={`${body} max-w-prose pb-5`}>{text}</p>
    </details>)}
  </div>
}

export function Choices<T extends string>({ label, options, value, onChange }: { label: string; options: readonly { id: T; label: string }[]; value: T; onChange: (id: T) => void }) {
  return <div role="group" aria-label={label} className="flex flex-wrap gap-2">
    {options.map((o) => <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)} className={`min-h-11 rounded-lg border px-4 text-sm font-semibold transition-colors ${o.id === value ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand"}`}>{o.label}</button>)}
  </div>
}

export function FeeSummary() {
  const campus = useCampus()
  return <Section name="classes" empty="Fees are not listed yet. Call the office to ask.">{({ classes }) => <>
    <div className="flex justify-between gap-4 border-b-2 border-brand pb-2 text-sm font-semibold"><span>Class</span><span>Standard fee (monthly)</span></div>
    <dl className="divide-y divide-line border-b border-line">{classes.map((c) => <div key={c.className} className="flex items-center justify-between gap-4 py-2.5"><dt className="font-semibold">{c.className}<span className="block text-sm font-normal text-muted">Annual fee {rupees(c.annualFee)}</span></dt><dd className="font-semibold text-brand tabular-nums">{rupees(c.standardFee)}</dd></div>)}</dl>
    <p className="mt-6">Admission fee: <b className="font-semibold">{rupees(campus.admissionFee)}</b>, paid once on joining.</p>
    <p className={`${body} mt-2 text-sm`}>{campus.feeNote}</p>
  </>}</Section>
}

/** Every class with its sections, monthly standard fee and annual fee. */
export function ClassTable({ classes }: { classes: ClassItem[] }) {
  return <table className="w-full text-left"><thead><tr className="bg-deep text-sm text-white">{["Class", "Sections", "Standard fee (monthly)", "Annual fee"].map((t, i) => <th key={t} scope="col" className={`px-3 py-3.5 align-bottom font-semibold sm:px-5 ${i === 1 || i === 3 ? "hidden sm:table-cell" : ""} ${i > 1 ? "text-right" : ""}`}>{t}</th>)}</tr></thead>
    <tbody>{classes.map((c) => <tr key={c.className} className="border-b border-line even:bg-mist"><th scope="row" className="px-3 py-3.5 font-semibold sm:px-5">{c.className}<span className="block text-sm font-normal text-muted sm:hidden">Annual {rupees(c.annualFee)}</span>{c.sections?.length > 0 && <span className="block text-sm font-normal text-muted sm:hidden">Sections {c.sections.join(", ")}</span>}</th><td className="hidden px-5 py-3.5 text-muted sm:table-cell">{c.sections?.join(", ") || "One section"}</td><td className="px-3 py-3.5 text-right font-semibold tabular-nums sm:px-5">{rupees(c.standardFee)}</td><td className="hidden px-5 py-3.5 text-right whitespace-nowrap tabular-nums sm:table-cell">{rupees(c.annualFee)}</td></tr>)}</tbody></table>
}

/** Sorts classes into the two learning stages by name. */
export const stageOf = (className: string) => (/mont|\bpg\b|play|nurs|prep|\bkg\b/i.test(className) ? "foundational" : "school")

const hasContent = (value: unknown): boolean => {
  if (value === null || value === undefined || value === "") return false
  if (Array.isArray(value)) return value.length > 0
  if (typeof value === "object") return Object.entries(value).some(([key, v]) => key !== "title" && hasContent(v))
  return true
}

/**
 * Shows one SoftSchool section. While it loads there is a placeholder, and a failed request can be retried.
 * With "quiet", an empty or failed section is left out, which suits the home page.
 */
export function Section<N extends SectionName>({ name, children, empty = "Nothing has been added here yet. Please check back soon.", quiet = false }: { name: N; children: (data: SchoolData[N]) => ReactNode; empty?: string; quiet?: boolean }) {
  const { status, data, retry } = useSection(name)
  if (status === "ready" && hasContent(data)) return <>{children(data!)}</>
  if (quiet) return null
  if (status === "loading") return <div role="status" className="space-y-4 py-2"><span className="sr-only">Loading</span>{["w-2/5 h-9", "w-full h-5", "w-11/12 h-5", "w-3/4 h-5"].map((c) => <div key={c} className={`${c} max-w-2xl animate-pulse rounded bg-mist`} />)}</div>
  if (status === "error") return <div role="alert" className="max-w-xl rounded-xl bg-mist p-6"><p className="font-semibold">This part of the page did not load.</p><p className={`${body} mt-1`}>Check your connection and try again.</p><button type="button" onClick={retry} className={`${inkButton} mt-4`}>Try again</button></div>
  return <p className={`${body} max-w-xl rounded-xl bg-mist p-6`}>{empty}</p>
}

export function Paragraphs({ text, className = "" }: { text: string; className?: string }) {
  return <div className={`${body} max-w-prose space-y-4 ${className}`}>{text.split(/\n\s*\n/).map((p, i) => <p key={i}>{p.split("\n").map((line, j) => <Fragment key={j}>{j > 0 && <br />}{line}</Fragment>)}</p>)}</div>
}

/** Photo of a person, or their initials when there is no photo. */
export function Portrait({ url, name, className }: { url: string; name: string; className: string }) {
  if (url) return <img src={url} alt={name} loading="lazy" className={`${className} shrink-0 rounded-xl object-cover object-top`} />
  return <span aria-hidden="true" className={`${className} grid shrink-0 place-items-center rounded-xl bg-mist font-display text-2xl font-semibold text-brand`}>{name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}</span>
}

export function FacebookIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 22v-8.5h2.9l.5-3.5H14V7.8c0-1 .4-1.8 1.9-1.8h1.6V2.9c-.8-.1-1.6-.2-2.4-.2-2.9 0-4.6 1.7-4.6 4.7V10H7.5v3.5h3V22z" /></svg>
}

/** A phone inside a speech bubble, for WhatsApp links. */
export function WhatsAppIcon({ size = 19 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0"><path d="M3 21l1.4-4.6A9 9 0 1 1 8 19.8z" /><path d="M9 8.2c.2-.5.9-.6 1.2-.1l.7 1.3c.2.4 0 .7-.5 1.2.5 1.1 1.5 2 2.7 2.5.5-.6.8-.8 1.2-.6l1.3.7c.5.3.4 1-.1 1.3-.8.6-1.7.7-2.8.2-1.700-.700-3.200-2.200-3.900-3.900-.400-1-.300-1.900.2-2.600z" fill="currentColor" stroke="none" /></svg>
}

export function TikTokIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.6 3h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.7a5.8 5.8 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6z" /></svg>
}

/** Shared open and close behaviour for modal dialogs controlled by React state. */
export function useDialog(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])
  return ref
}
