import { useEffect, useRef, useState, type ReactNode } from "react"
import { Phone, X } from "lucide-react"
import { useLocation, useNavigate, useSearchParams } from "react-router"
import { telephone, useCampus, useContact } from "./campus"
import { body, External, FeeSummary, inkButton, lineButton, PageLink, useDialog, type PanelName, waButton, WhatsAppIcon } from "./ui"

const panels: Record<PanelName, { title: string; page: string; pageLabel: string; content: ReactNode }> = {
  fees: { title: "Classes and fees", page: "/academics", pageLabel: "See all classes and fees", content: <FeeSummary /> },
  documents: { title: "What to bring", page: "/admissions", pageLabel: "Open the admissions planner", content: <><p className={body}>The school confirms its own document list, so call before you visit. These are worth having ready:</p><ul className="mt-5 divide-y divide-line border-y border-line">{["Proof of your child's age", "Records from the previous school, if there is one", "The class you are asking about", "For Class 9: Biology or Computer Science"].map((i) => <li key={i} className="py-3.5">{i}</li>)}</ul></> },
  contact: { title: "Contact the office", page: "/contact", pageLabel: "Open the contact page", content: <ContactList /> },
}

export function ContactList() {
  const { facebook, tiktok } = useCampus()
  const c = useContact()
  const rows: [string, ReactNode][] = [
    ...c.phones.map((n, i): [string, ReactNode] => [c.phones.length > 1 ? `Phone ${i + 1}` : "Phone", <a href={telephone(n)}>{n}</a>]),
    ["WhatsApp", <External href={c.whatsapp()}>{c.whatsappNumber}</External>],
    ["Email", <a href={`mailto:${c.email}`}>{c.email}</a>],
    ["Facebook", <External href={facebook}>Our Facebook page</External>],
    ...(tiktok ? [["TikTok", <External href={tiktok}>Our TikTok page</External>] as [string, ReactNode]] : []),
    ["Address", <External href={c.mapUrl}>{c.address}</External>],
  ]
  return <dl className="divide-y divide-line border-y border-line">
    {rows.map(([k, v]) => <div key={k} className="flex flex-wrap justify-between gap-x-6 py-1.5"><dt className="py-2.5 text-muted">{k}</dt><dd className="font-semibold text-brand [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:hover:underline">{v}</dd></div>)}
  </dl>
}

export default function InfoPanel() {
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const contact = useContact()
  const requested = params.get("panel")
  const active = requested && Object.hasOwn(panels, requested) ? (requested as PanelName) : null
  const [shown, setShown] = useState<PanelName>("fees")
  const scroller = useRef<HTMLDivElement>(null)
  const ref = useDialog(active !== null)
  // Keep the last panel's content in place while the closing animation runs.
  useEffect(() => {
    if (!active) return
    setShown(active)
    scroller.current?.scrollTo(0, 0)
  }, [active])
  function close() {
    if (!active) return
    if (state?.fromPage) return void navigate(-1)
    const next = new URLSearchParams(params)
    next.delete("panel")
    setParams(next, { replace: true, preventScrollReset: true })
  }
  const { title, page, pageLabel, content } = panels[active ?? shown]
  return <dialog ref={ref} aria-labelledby="panel-title" onCancel={(e) => { e.preventDefault(); close() }} onClick={(e) => { if (e.target === e.currentTarget) close() }} className="panel m-0 ml-auto h-dvh max-h-none w-full max-w-[480px] bg-paper text-ink">
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
        <h2 id="panel-title" className="font-display text-3xl font-semibold">{title}</h2>
        <button type="button" onClick={close} aria-label={`Close ${title}`} className="grid size-11 place-items-center rounded-lg hover:bg-mist"><X aria-hidden="true" /></button>
      </div>
      <div ref={scroller} className="flex-1 overflow-y-auto px-6 py-6">
        {content}
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={contact.phoneHref} className={lineButton}><Phone size={17} aria-hidden="true" /> Call</a>
          <External href={contact.whatsapp(`I have a question about: ${title.toLowerCase()}.`)} className={waButton}><WhatsAppIcon /> WhatsApp</External>
        </div>
      </div>
      <div className="border-t border-line px-6 py-4"><PageLink to={page} replace className={`${inkButton} w-full`}>{pageLabel}</PageLink></div>
    </div>
  </dialog>
}
