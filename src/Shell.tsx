import { useEffect, useRef, useState } from "react"
import { ChevronDown, Home, Menu, Phone, Search, Wallet, X } from "lucide-react"
import { Link, Outlet, ScrollRestoration, useLocation, useNavigate, useNavigationType } from "react-router"
import { campuses, campusPath, CampusProvider, fullName, useCampus, useContact, usePath } from "./campus"
import InfoPanel from "./InfoPanel"
import NewsPopup from "./NewsPopup"
import { applyTextSize, readTextSize, textSizes } from "./textSize"
import { asset, legalLinks, pageInfo, school, sections, software } from "./site"
import { External, FacebookIcon, frame, inkButton, PageLink, PanelLink, TikTokIcon, useDialog, type PanelName, WhatsAppIcon } from "./ui"

const within = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`)

/** Switches campus and keeps the visitor on the same page, without reloading. */
function CampusSwitch({ onSwitch, className = "" }: { onSwitch?: () => void; className?: string }) {
  const campus = useCampus()
  const path = usePath()
  // A news story belongs to one campus, so its page leads to the other campus's news list.
  const target = path.startsWith("/news/") && !["/news/events", "/news/downloads"].includes(path) ? "/news" : path
  return <nav aria-label="Choose a campus" className={`flex rounded-lg bg-white/12 p-1 ${className}`}>
    {campuses.map((c) => <Link key={c.id} viewTransition to={campusPath(c, target)} onClick={onSwitch} aria-current={c.id === campus.id ? "true" : undefined} className={`flex min-h-9 flex-1 items-center justify-center rounded-md px-2 text-center text-sm leading-tight font-semibold sm:px-3 sm:whitespace-nowrap ${c.id === campus.id ? "bg-white text-deep" : "text-white hover:bg-white/15"}`}>{c.name}</Link>)}
  </nav>
}

/** Lets anyone make all text bigger. The choice is remembered on their device. */
function TextSize({ className = "" }: { className?: string }) {
  const [size, setSize] = useState(readTextSize)
  return <div role="group" aria-label="Text size" className={`items-center ${className}`}>
    {textSizes.map((t, i) => <button key={t.id} type="button" aria-pressed={size === t.id} aria-label={t.label} title={t.label} onClick={() => { applyTextSize(t.id); setSize(t.id) }} style={{ fontSize: 14 + i * 4 }} className={`grid size-10 place-items-center rounded-md leading-none font-bold ${size === t.id ? "bg-white text-deep" : "hover:bg-white/15"}`}>A</button>)}
  </div>
}

/** Phone-only bar that keeps the four most useful actions under the thumb. */
function ActionBar() {
  const { phoneHref, whatsapp } = useContact()
  const item = "flex min-h-15 flex-col items-center justify-center gap-1 text-xs font-semibold text-deep active:bg-mist"
  return <nav aria-label="Quick actions" className="action-bar fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] sm:hidden">
    <PageLink to="/" className={item}><Home size={21} aria-hidden="true" />Home</PageLink>
    <PanelLink panel="fees" className={item}><Wallet size={21} aria-hidden="true" />Fees</PanelLink>
    <a href={phoneHref} className={item}><Phone size={21} aria-hidden="true" />Call</a>
    <External href={whatsapp("I have a question about the school.")} className={item}><WhatsAppIcon size={22} />WhatsApp</External>
  </nav>
}

/** WhatsApp stays one tap away on tablets and computers. Phones have it in the bottom bar. */
function FloatingWhatsApp() {
  const { whatsapp, whatsappNumber } = useContact()
  return <External href={whatsapp("I have a question about the school.")} className="floating-whatsapp fixed right-5 bottom-5 z-20 hidden min-h-14 items-center gap-2.5 rounded-full bg-whatsapp px-5 font-semibold text-white shadow-lg shadow-deep/25 hover:bg-[#0f5f2d] sm:inline-flex"><WhatsAppIcon size={25} /> <span className="max-lg:sr-only">{whatsappNumber}</span></External>
}

function TopBar() {
  const campus = useCampus()
  const { phone, phoneHref, whatsapp, whatsappNumber } = useContact()
  const item = "inline-flex min-h-11 items-center gap-2 hover:text-accent"
  return <div className="bg-deep text-white">
    {!campus.live && <p className="border-b border-line bg-mist px-4 py-1.5 text-center text-[0.8125rem] text-ink">Preview with sample content. News, events, awards and branch details are not real yet.</p>}
    <div className={`${frame} flex items-center justify-between gap-5 py-1.5`}>
      <CampusSwitch className="w-full sm:w-auto" />
      <div className="hidden items-center gap-6 text-sm font-semibold sm:flex"><TextSize className="hidden md:flex" /><a href={phoneHref} className={`${item} max-lg:hidden`}><Phone size={16} aria-hidden="true" />{phone}</a><External href={whatsapp()} className={`${item} max-xl:hidden`}><WhatsAppIcon /> WhatsApp {whatsappNumber}</External><External href={campus.facebook} className={item}><FacebookIcon /> <span className="max-lg:sr-only">Facebook</span></External>{campus.tiktok && <External href={campus.tiktok} className={item}><TikTokIcon /> <span className="max-lg:sr-only">TikTok</span></External>}</div>
    </div>
  </div>
}

function Brand({ light = false }: { light?: boolean }) {
  const campus = useCampus()
  return <PageLink to="/" aria-label={`${school} home`} className={`inline-flex min-h-14 min-w-0 items-center gap-2 sm:gap-3 ${light ? "text-white" : "text-brand"}`}>
    <img src={asset("school-logo")} alt="" width={48} height={48} className="size-10 shrink-0 rounded-full bg-white sm:size-12" />
    <span className="flex min-w-0 flex-col"><span className="font-display text-[1.375rem] leading-none font-bold">Precedent</span><span className="mt-1 text-[0.8125rem] leading-none font-semibold">School &amp; College{campus.base ? `, ${campus.name.replace(" Branch", "")}` : ", Attock"}</span></span>
  </PageLink>
}

function DesktopNav() {
  const { key } = useLocation()
  const pathname = usePath()
  const [open, setOpen] = useState<string | null>(null)
  const nav = useRef<HTMLElement>(null)
  useEffect(() => setOpen(null), [key])
  useEffect(() => {
    if (!open) return
    const outside = (e: PointerEvent) => { if (!nav.current?.contains(e.target as Node)) setOpen(null) }
    document.addEventListener("pointerdown", outside)
    return () => document.removeEventListener("pointerdown", outside)
  }, [open])
  return <nav ref={nav} aria-label="Main navigation" className="desktop-nav hidden lg:block" onKeyDown={(e) => {
    if (e.key !== "Escape" || !open) return
    nav.current?.querySelector<HTMLElement>(`[data-toggle="${open}"]`)?.focus()
    setOpen(null)
  }}>
    <ul className="flex items-center gap-1 xl:gap-2">
      <li><PageLink to="/" aria-current={pathname === "/" ? "page" : undefined} className={`flex min-h-20 items-center gap-1.5 px-2 text-[0.9375rem] font-semibold hover:text-brand ${pathname === "/" ? "text-brand underline decoration-2 underline-offset-8" : ""}`}><Home size={17} aria-hidden="true" /> Home</PageLink></li>
      {sections.map((s) => <li key={s.id} className="relative" onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(s.children.length ? s.id : null) }} onPointerLeave={(e) => { if (e.pointerType === "mouse") setOpen(null) }}>
        <div className="flex items-center">
          <PageLink to={s.to} aria-current={within(pathname, s.to) ? "page" : undefined} className={`flex min-h-20 items-center px-2 text-[0.9375rem] font-semibold hover:text-brand ${within(pathname, s.to) ? "text-brand underline decoration-2 underline-offset-8" : ""}`}>{s.label}</PageLink>
          {s.children.length > 0 && <button type="button" data-toggle={s.id} aria-expanded={open === s.id} aria-controls={`menu-${s.id}`} aria-label={`${s.label} pages`} onClick={(e) => setOpen(e.detail > 0 || open !== s.id ? s.id : null)} className="-ml-1 grid size-9 place-items-center rounded hover:bg-mist"><ChevronDown size={16} aria-hidden="true" className={`transition-transform ${open === s.id ? "rotate-180" : ""}`} /></button>}
        </div>
        {open === s.id && <ul id={`menu-${s.id}`} className="absolute top-full left-0 w-72 rounded-b-xl border border-t-0 border-line bg-white p-2 shadow-xl shadow-deep/10">
          {s.children.map((c) => <li key={c.to}><PageLink to={c.to} aria-current={pathname === c.to ? "page" : undefined} className={`block rounded-lg px-3 py-2.5 hover:bg-mist ${pathname === c.to ? "bg-mist" : ""}`}><span className="block font-semibold">{c.label}</span><span className="block text-sm text-muted">{c.hint}</span></PageLink></li>)}
        </ul>}
      </li>)}
    </ul>
  </nav>
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePath()
  const { facebook, tiktok } = useCampus()
  const { phone, phoneHref, whatsapp, whatsappNumber } = useContact()
  const ref = useDialog(open)
  const item = "flex min-h-12 items-center rounded-lg px-3"
  return <dialog ref={ref} aria-label="Menu" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose() }} className="panel m-0 ml-auto h-dvh max-h-none w-full max-w-[420px] bg-paper text-ink">
    <div className="flex h-full flex-col">
      <div className="flex h-[4.5rem] shrink-0 items-center justify-between border-b border-line pr-4 pl-6"><p className="font-display text-2xl font-semibold">Menu</p><button type="button" onClick={onClose} aria-label="Close menu" className="grid size-11 place-items-center rounded-lg hover:bg-mist"><X aria-hidden="true" /></button></div>
      <nav aria-label="Mobile navigation" className="flex-1 overflow-y-auto px-3 py-3" onClick={(e) => { if ((e.target as Element).closest("a")) onClose() }}>
        <PageLink to="/" className={`${item} gap-2 font-semibold`}><Home size={19} aria-hidden="true" /> Home</PageLink>
        {sections.map((s) => s.children.length === 0
          ? <PageLink key={s.id} to={s.to} className={`${item} font-semibold`}>{s.label}</PageLink>
          : <details key={s.id} open={within(pathname, s.to)} className="group">
            <summary className={`${item} list-none justify-between font-semibold`}>{s.label}<ChevronDown size={18} aria-hidden="true" className="group-open:rotate-180" /></summary>
            <ul className="mb-2 ml-3 border-l border-line pl-2">{s.children.map((c) => <li key={c.to}><PageLink to={c.to} aria-current={pathname === c.to ? "page" : undefined} className={`${item} ${pathname === c.to ? "bg-mist font-semibold text-brand" : ""}`}>{c.label}</PageLink></li>)}</ul>
          </details>)}
      </nav>
      <div className="space-y-2.5 bg-deep p-4 text-white"><div className="flex items-center justify-between font-semibold">Text size<TextSize className="flex" /></div><CampusSwitch onSwitch={onClose} /><External href={whatsapp("I have a question about the school.")} className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-whatsapp text-sm font-semibold"><WhatsAppIcon /> WhatsApp {whatsappNumber}</External><div className="flex gap-3"><a href={phoneHref} className="flex min-h-12 flex-1 items-center justify-center rounded-lg bg-white text-sm font-semibold text-deep">Call {phone}</a><External href={facebook} className="flex min-h-12 items-center gap-2 rounded-lg border border-white/50 px-4 text-sm font-semibold"><FacebookIcon /> Facebook</External></div>{tiktok && <External href={tiktok} className="flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/50 px-4 text-sm font-semibold"><TikTokIcon /> TikTok</External>}</div>
    </div>
  </dialog>
}

type Found = { label: string; hint: string; to?: string; panel?: PanelName; words?: string }
const index: Found[] = [
  ...sections.flatMap((s) => (s.children.length ? s.children : [{ to: s.to, label: s.label, hint: "Phone, WhatsApp, email and map" }]).map((c) => ({ ...c, words: `${s.label} ${extra(c.to)}` }))),
  ...legalLinks.map((l) => ({ ...l, hint: "Website information" })),
]
function extra(to: string) {
  const words: Record<string, string> = { "/admissions/fees": "cost price money charges rupees fund", "/about/staff": "teachers faculty principal director management", "/about/history": "founders founded year", "/about/achievements": "awards medals prizes", "/about/messages": "principal message director", "/news/events": "calendar dates meeting sports day", "/news/downloads": "pdf prospectus timetable files", "/news": "notice announcements", "/academics": "sections grades fees standard cost monthly price", "/admissions": "apply registration join documents enquiry", "/campus-life/gallery": "photos pictures images videos", "/campus-life": "canteen library lab generator cctv", "/contact": "phone number address location whatsapp email" }
  return words[to] ?? ""
}

function Finder({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("")
  const ref = useDialog(open)
  const navigate = useNavigate()
  const campus = useCampus()
  const { phone, phoneHref } = useContact()
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  const results = index.filter((r) => terms.every((t) => `${r.label} ${r.hint} ${r.words}`.toLowerCase().includes(t)))
  useEffect(() => { if (open) setQuery("") }, [open])
  return <dialog ref={ref} aria-label="Find a page" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose() }} className="viewer mx-auto mt-[8dvh] max-h-[80dvh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-xl bg-paper text-ink">
    <div className="flex max-h-[80dvh] flex-col">
      <form className="flex items-center gap-3 border-b border-line px-5" onSubmit={(e) => { e.preventDefault(); if (results[0]?.to) { onClose(); navigate(campusPath(campus, results[0].to), { viewTransition: true }) } }}>
        <Search size={19} className="shrink-0 text-brand" aria-hidden="true" />
        <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search the site" placeholder="Try fees, news or admission" className="h-16 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-muted" />
        <button type="button" onClick={onClose} aria-label="Close search" className="grid size-11 place-items-center rounded-lg hover:bg-mist"><X aria-hidden="true" /></button>
      </form>
      <p role="status" className="sr-only">{results.length} pages found</p>
      {results.length ? <ul className="overflow-y-auto p-2">{results.map((r) => <li key={r.to}><PageLink to={r.to!} onClick={onClose} className="block rounded-lg px-4 py-2.5 hover:bg-mist"><span className="block font-semibold">{r.label}</span><span className="block text-sm text-muted">{r.hint}</span></PageLink></li>)}</ul>
        : <p className="p-6 leading-7 text-muted">No page matches “{query}”. Try a shorter word, or call the office on <a className="font-semibold text-brand underline" href={phoneHref}>{phone}</a>.</p>}
    </div>
  </dialog>
}

function Header() {
  const [overlay, setOverlay] = useState<"menu" | "find" | null>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && !document.querySelector("dialog[open]")) { e.preventDefault(); setOverlay("find") }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
  const icon = "grid size-11 place-items-center rounded-lg text-brand hover:bg-mist"
  return <>
    <header className="site-header sticky top-0 z-20 border-b border-line bg-paper">
      <div className={`${frame} flex h-[4.5rem] items-center justify-between gap-4 lg:h-20`}>
        <Brand />
        <DesktopNav />
        <div className="flex shrink-0 items-center lg:gap-3">
          <button type="button" onClick={() => setOverlay("find")} aria-label="Find a page" className={icon}><Search size={20} aria-hidden="true" /></button>
          <span className="header-action hidden xl:block"><PageLink to="/admissions#planner" className={inkButton}>Plan admission</PageLink></span>
          <button type="button" onClick={() => setOverlay("menu")} aria-label="Open menu" className={`menu-button ${icon} lg:hidden`}><Menu size={23} aria-hidden="true" /></button>
        </div>
      </div>
    </header>
    <MobileMenu open={overlay === "menu"} onClose={() => setOverlay((o) => (o === "menu" ? null : o))} />
    <Finder open={overlay === "find"} onClose={() => setOverlay((o) => (o === "find" ? null : o))} />
  </>
}

/** Credit for the software that runs the school. It opens the SoftSchool website. */
function SoftwareCredit() {
  return <div className="border-t border-white/20 bg-[#0a1e38]"><div className={`${frame} flex flex-wrap items-center justify-center gap-x-4 gap-y-2 py-5 text-center`}>
    <span className="text-haze">Our school runs on</span>
    <External href={software.url} className="inline-flex min-h-16 items-center gap-3 rounded-lg bg-white px-5 py-2 font-display text-xl font-bold text-deep hover:bg-accent">{software.logo && <img src={`${import.meta.env.BASE_URL}images/${software.logo}`} alt="" width={370} height={366} className="h-12 w-auto" />}{software.name}</External>
  </div></div>
}

function Footer() {
  const { facebook, tiktok } = useCampus()
  const { address } = useContact()
  const link = "inline-flex min-h-10 items-center text-haze hover:text-white hover:underline"
  return <footer className="bg-deep pb-15 text-white sm:pb-0">
    <div className={`${frame} py-12`}>
      <div className="grid gap-10 lg:grid-cols-[1.2fr_3fr]">
        <div><Brand light /><p className="mt-4 max-w-60 leading-7 text-haze">{address}</p><p className="mt-2"><PanelLink panel="contact" className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">Contact the office</PanelLink></p><p className="mt-3"><External href={facebook} className="inline-flex min-h-11 items-center gap-2.5 rounded-lg bg-white/15 px-4 text-sm font-semibold hover:bg-white/25"><FacebookIcon /> Follow us on Facebook</External></p>{tiktok && <p className="mt-3"><External href={tiktok} className="inline-flex min-h-11 items-center gap-2.5 rounded-lg bg-white/15 px-4 text-sm font-semibold hover:bg-white/25"><TikTokIcon /> Follow us on TikTok</External></p>}</div>
        <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {sections.filter((s) => s.children.length).map((s) => <div key={s.id}><h2 className="font-semibold">{s.label}</h2><ul className="mt-2 text-[0.9375rem]">{s.children.map((c) => <li key={c.to}><PageLink to={c.to} className={link}>{c.label}</PageLink></li>)}</ul></div>)}
        </nav>
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 border-t border-white/20 pt-4 text-sm"><p>© {new Date().getFullYear()} {school}</p><CampusSwitch className="my-2" /><div className="flex flex-wrap gap-x-6">{legalLinks.map((l) => <PageLink key={l.to} to={l.to} className={link}>{l.label}</PageLink>)}</div></div>
    </div>
    <SoftwareCredit />
  </footer>
}

function Frame() {
  const { hash, pathname } = useLocation()
  const campus = useCampus()
  const path = usePath()
  const type = useNavigationType()
  const first = useRef(true)
  const info = pageInfo[path] ?? (path.startsWith("/news/") ? pageInfo["/news"] : ["Page not found", "This page could not be found."])
  const title = path === "/" ? `${fullName(campus)} | Attock, Pakistan` : `${info[0]} | ${fullName(campus)}`
  useEffect(() => {
    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute("content", info[1])
    // After a page change, move keyboard focus to the new content unless it is on a tab that is still there.
    if (first.current) { first.current = false; return }
    if (type !== "POP" && !hash && !document.activeElement?.closest("[data-subnav]")) document.getElementById("main-content")?.focus({ preventScroll: true })
  }, [pathname])
  return <>
    <a href="#main-content" onClick={(e) => { e.preventDefault(); document.getElementById("main-content")?.focus() }} className="sr-only z-50 bg-paper p-3 text-brand focus:fixed focus:top-2 focus:left-2 focus:not-sr-only">Skip to content</a>
    <TopBar />
    <Header />
    <main id="main-content" tabIndex={-1}><Outlet key={campus.id} /></main>
    <Footer />
    <ActionBar />
    <FloatingWhatsApp />
    <InfoPanel key={`panel-${campus.id}`} />
    <NewsPopup key={`popup-${campus.id}`} />
    <p aria-live="polite" className="sr-only">{title}</p>
    <ScrollRestoration />
  </>
}

export default function Shell() {
  return <CampusProvider><Frame /></CampusProvider>
}
