import { useEffect, useState } from "react"
import { X } from "lucide-react"
import { fileUrl, useCampus, usePath, useSection } from "./campus"
import { embedUrl, External, inkButton, PageLink, useDialog } from "./ui"

const seen = new Set<string>()

/** The SoftSchool news popup. It opens once per visit, on the home page, when it is turned on in SoftSchool. */
export default function NewsPopup() {
  const campus = useCampus()
  const path = usePath()
  const { data } = useSection("news-popup")
  const [open, setOpen] = useState(false)
  const ref = useDialog(open)
  const key = `popup:${campus.id}:${data?.heading}:${data?.text}:${data?.image}:${data?.video}`
  const ready = path === "/" && data?.enabled === true && !!(data.heading || data.text || data.image || data.video)
  useEffect(() => {
    if (!ready || seen.has(key)) return setOpen(false)
    try { if (sessionStorage.getItem(key)) return } catch { /* storage can be blocked; the popup then shows once per page load */ }
    const id = setTimeout(() => {
      if (document.querySelector("dialog[open]")) return
      seen.add(key)
      try { sessionStorage.setItem(key, "1") } catch { /* as above */ }
      setOpen(true)
    }, 1200)
    return () => clearTimeout(id)
  }, [ready, key])
  if (!data) return null
  const image = fileUrl(campus, "images", data.image)
  const embed = data.video ? embedUrl(data.video) : ""
  return <dialog ref={ref} aria-label={data.heading || "School notice"} onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) setOpen(false) }} className="viewer m-auto max-h-[88dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-paper text-ink">
    <div className="relative">
      {open && embed ? <iframe src={embed} title={data.heading || "School video"} allowFullScreen className="aspect-video w-full" /> : image && <img src={image} alt="" className="aspect-[16/9] w-full object-cover" />}
      <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="Close notice" className="absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-white text-deep shadow-lg hover:bg-accent"><X aria-hidden="true" /></button>
      <div className="border-t-4 border-accent p-6 sm:p-8">
        {data.heading && <h2 className="pr-10 font-display text-3xl leading-tight font-semibold">{data.heading}</h2>}
        {data.text && <p className="mt-3 leading-7 whitespace-pre-line text-muted">{data.text}</p>}
        {data.video && !embed && /^https?:/.test(data.video) && <External href={data.video} className="mt-3 inline-block font-semibold text-brand underline">Watch the video</External>}
        <div className="mt-6"><PageLink to="/news" onClick={() => setOpen(false)} className={inkButton}>See all news</PageLink></div>
      </div>
    </div>
  </dialog>
}
