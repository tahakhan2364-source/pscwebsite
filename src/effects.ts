import "./effects.css"

// Scroll, mouse and picture animations. Works on the finished page, so no component needs editing.
const targets = "main :is(h1, h2, h3, p, img, figure, li, details, table, dl, article), main [aria-roledescription='carousel']"
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches

function reveal() {
  const show = new IntersectionObserver((entries) => {
    let order = 0
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue
      const el = target as HTMLElement
      show.unobserve(el)
      el.removeAttribute("data-reveal")
      const from = el.matches("img, figure, [aria-roledescription]") ? { opacity: 0, translate: "0 2rem", scale: "0.92" } : { opacity: 0, translate: "0 2rem" }
      el.animate([{ ...from, offset: 0 }], { duration: 750, delay: Math.min(order++, 6) * 90, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" })
    }
  }, { rootMargin: "0px 0px -5% 0px" })

  const seen = new WeakSet<Element>()
  const scan = () => document.querySelectorAll<HTMLElement>(targets).forEach((el) => {
    if (seen.has(el)) return
    seen.add(el)
    // Skip pop-ups, the slider's insides, and anything inside a block that already animates.
    if (el.closest("dialog") || el.parentElement?.closest("[data-reveal], [aria-roledescription='carousel']")) return
    el.setAttribute("data-reveal", "")
    show.observe(el)
  })
  new MutationObserver(scan).observe(document.getElementById("root")!, { childList: true, subtree: true })
  scan()
}

function scrolling() {
  const bar = document.body.appendChild(document.createElement("div"))
  bar.className = "scroll-progress"
  bar.setAttribute("aria-hidden", "true")
  const update = () => {
    const room = document.documentElement.scrollHeight - innerHeight
    bar.style.scale = `${room > 0 ? Math.min(scrollY / room, 1) : 0} 1`
    document.documentElement.toggleAttribute("data-scrolled", scrollY > 80)
  }
  addEventListener("scroll", update, { passive: true })
  addEventListener("resize", update)
  update()
}

function cursor() {
  const ring = document.body.appendChild(document.createElement("div"))
  ring.className = "cursor-ring"
  ring.setAttribute("aria-hidden", "true")
  let x = 0, y = 0, cx = 0, cy = 0, frame = 0
  const follow = () => {
    cx += (x - cx) * 0.18
    cy += (y - cy) * 0.18
    ring.style.translate = `${cx}px ${cy}px`
    frame = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(follow) : 0
  }
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return
    x = e.clientX
    y = e.clientY
    const over = e.target as HTMLElement
    ring.classList.add("on")
    ring.classList.toggle("big", !!over.closest("a, button, summary, img"))
    // The zoom leans toward the mouse.
    if (over.tagName === "IMG") {
      const box = over.getBoundingClientRect()
      over.style.transformOrigin = `${((x - box.left) / box.width) * 100}% ${((y - box.top) / box.height) * 100}%`
    }
    if (!frame) frame = requestAnimationFrame(follow)
  })
  document.documentElement.addEventListener("pointerleave", () => ring.classList.remove("on"))
}

export function startEffects() {
  scrolling()
  if (calm) return
  reveal()
  if (mouse) cursor()
}
