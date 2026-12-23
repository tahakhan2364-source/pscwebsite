import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"
import { h2, PageLink } from "./ui"

/** Picture slider. It changes by itself every five seconds, stops while the cursor is on it, and carries on when the cursor leaves. */
export default function Slider({ slides }: { slides: { src: string; caption: string }[] }) {
  const [index, setIndex] = useState(0)
  const [seen, setSeen] = useState(1)
  const [playing, setPlaying] = useState(true)
  const [held, setHeld] = useState(false)
  const touch = useRef(0)
  const count = slides.length
  const at = count ? index % count : 0
  const go = (to: number) => { setIndex((to + count) % count); setSeen(count) }
  useEffect(() => { // Fetch the next picture early, so slides never arrive blank.
    const id = setTimeout(() => setSeen((n) => Math.max(n, at + 2)), 1500)
    return () => clearTimeout(id)
  }, [at])
  useEffect(() => {
    if (!playing || held || count < 2) return
    const id = setInterval(() => { if (!document.hidden) setIndex((i) => (i + 1) % count) }, 5000)
    return () => clearInterval(id)
  }, [playing, held, count, index])
  const control = "grid size-12 place-items-center rounded-full bg-white text-deep hover:bg-accent"
  return <div role="region" aria-roledescription="carousel" aria-label="School photos" className="grid items-center gap-8 md:grid-cols-[1.5fr_1fr] lg:grid-cols-[1.9fr_1fr] lg:gap-14"
    onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
    onFocus={(e) => { if (e.target.matches(":focus-visible")) setHeld(true) }} onBlur={() => setHeld(false)}>
    <div className="relative aspect-[4/3] sm:aspect-[3/2] touch-pan-y overflow-hidden rounded-xl bg-white/10"
      onTouchStart={(e) => { touch.current = e.touches[0].clientX }}
      onTouchEnd={(e) => { const moved = e.changedTouches[0].clientX - touch.current; if (count > 1 && Math.abs(moved) > 45) go(at + (moved < 0 ? 1 : -1)) }}>
      {slides.map(({ src, caption }, i) => <img key={src} src={i < seen || i === at ? src : undefined} alt={i === at ? caption || `School photo ${i + 1} of ${count}` : ""} aria-hidden={i !== at} className={`absolute inset-0 h-full w-full object-cover object-[50%_30%] transition-opacity duration-700 ${i === at ? "opacity-100" : "opacity-0"}`} />)}
    </div>
    <div>
      <h2 className={h2}>Life at our school</h2>
      <p className="mt-4 min-h-8 text-xl lg:min-h-16 leading-8 text-haze">{slides[at].caption}</p>
      {count > 1 && <>
        <div className="mt-5 flex items-center gap-3">
          <button type="button" className={control} onClick={() => go(at - 1)} aria-label="Previous slide"><ChevronLeft size={23} aria-hidden="true" /></button>
          <button type="button" className={control} onClick={() => go(at + 1)} aria-label="Next slide"><ChevronRight size={23} aria-hidden="true" /></button>
          <button type="button" className="grid size-12 place-items-center rounded-full border border-white/50 hover:bg-white/15" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause slides" : "Play slides"}>{playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
          <p className="ml-2 font-semibold tabular-nums">{at + 1} / {count}</p>
        </div>
        <ul className="mt-6 flex flex-wrap gap-2.5">{slides.map(({ src, caption }, i) => <li key={src}><button type="button" onClick={() => go(i)} aria-label={`Show photo ${i + 1}${caption && `: ${caption}`}`} aria-current={i === at ? "true" : undefined} className={`block overflow-hidden rounded-lg border-[3px] ${i === at ? "border-accent" : "border-transparent opacity-70 hover:opacity-100"}`}><img src={src} alt="" loading="lazy" className="h-12 w-16 object-cover" /></button></li>)}</ul>
      </>}
      <PageLink to="/campus-life/gallery" className="mt-5 inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">See all photos and videos</PageLink>
    </div>
  </div>
}
