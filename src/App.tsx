import { useEffect, useState, type FormEvent } from "react"
import { ArrowDown, ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, BookOpen, Compass, GraduationCap, Mail, MapPin, MessageCircle, Minus, Phone, Plus } from "lucide-react"
import { motion, MotionConfig } from "framer-motion"
import { createBrowserRouter, Link, Outlet, RouterProvider, useLocation } from "react-router"

const school = "Precedent School & College"
const reference = "https://hananrahimdev.github.io/precedent/"
const mapUrl = "https://www.google.com/maps/search/?api=1&query=Precedent+School+and+College+Attock"
const contacts = [
  { title: "Landline", label: "057 2700548", href: "tel:+92572700548", icon: Phone },
  { title: "Mobile", label: "0336 5750744", href: "tel:+923365750744", icon: Phone },
  { title: "WhatsApp", label: "0336 5750744", href: "https://wa.me/923365750744", icon: MessageCircle },
  { title: "Email", label: "pscattock@gmail.com", href: "mailto:pscattock@gmail.com", icon: Mail },
]
const photos = {
  frontage: { file: "school-front", alt: "Precedent School & College entrance with school transport parked outside", label: "School entrance and transport", category: "Facilities" },
  library: { file: "library", alt: "Students reading and writing together at a library table", label: "Reading together in the library", category: "Learning" },
  classroom: { file: "classroom", alt: "Students seated in a decorated classroom", label: "A view inside the classroom", category: "Learning" },
  lab: { file: "computer-lab", alt: "Desktop computers arranged along three sides of the school lab", label: "The computer lab", category: "Facilities" },
  playground: { file: "playground", alt: "Students gathered beside play equipment in the school garden", label: "The school playground", category: "Facilities" },
  outdoor: { file: "outdoor-activities", alt: "Students practising together on the school grounds", label: "Outdoor activities", category: "Activities" },
  gathering: { file: "school-gathering", alt: "Students seated at individual desks in an outdoor school gathering", label: "A gathering on the school grounds", category: "Activities" },
} as const
type SchoolPhoto = (typeof photos)[keyof typeof photos]
const links = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "academics", label: "Academics" },
  { id: "campus-life", label: "Campus Life" },
  { id: "admissions", label: "Admissions" },
  { id: "contact", label: "Contact" },
]
const legalLinks = [
  { to: "/privacy-policy", label: "Privacy Policy", description: "Understand what the checklist stores and what happens when you follow an external link." },
  { to: "/terms-and-conditions", label: "Terms & Conditions", description: "Read how to use the site and what to confirm with the school before applying or visiting." },
]
const pageInfo: Record<string, [string, string]> = {
  "/": [school + " | Attock, Pakistan", "Explore the educational philosophy, academic pathways and admissions guide for Precedent School & College in Attock, Punjab."],
  "/about": ["About Precedent", "Discover the principles behind an education in character, scholarship and purpose."],
  "/academics": ["Academics", "Explore the learning journey from foundational years to college preparation."],
  "/campus-life": ["Campus Life", "Explore the role of conversation, collaboration and participation in school life."],
  "/admissions": ["Admissions", "Prepare for an admissions conversation with an interactive checklist."],
  "/contact": ["Visit & Contact", "Find Precedent School & College in Attock, Punjab, Pakistan."],
  "/privacy-policy": ["Privacy Policy", "How this website handles admissions planner selections, contact links and external services."],
  "/terms-and-conditions": ["Terms & Conditions", "What to know about using the website and its admissions planning tools."],
}
const paths = [
  { title: "Foundational years", short: "Foundations", icon: Compass, grades: "Montessori · Nursery · Prep", detail: "Build confidence through language, number sense, observation and the pleasure of asking questions." },
  { title: "School years", short: "School", icon: BookOpen, grades: "Classes 1–9 listed for registration", detail: "Develop independence through close reading, thoughtful discussion and consistent study habits. The school's registration page asks Class 9 families about Biology or Computer Science." },
  { title: "College years", short: "College", icon: GraduationCap, grades: "First-year subject enquiries", detail: "The school’s registration page mentions Biology and Computer Science at first-year level. Ask the office which subject combinations and places are available for the current intake." },
]
const faqs = [
  ["How do I begin?", "Choose a stage in the planner, then call or message the school to confirm current entry requirements, dates and availability."],
  ["Which documents should I prepare?", "Ask the school which documents it requires. Previous school records and proof of age are useful topics to discuss before submitting anything."],
  ["Can I arrange a campus visit here?", "This site does not book visits. Call the school office on 057 2700548 to check visiting hours and arrange your visit before travelling."],
]
const frame = "mx-auto w-full max-w-[1440px] px-6 sm:px-10 lg:px-[6.1%]"
const button = "inline-flex min-h-12 items-center justify-center gap-4 px-5 py-3 text-sm font-semibold transition-colors"
const paperButton = `${button} bg-gold text-ink hover:bg-[#f4d79b]`
const inkButton = `${button} bg-wine text-white hover:bg-[#733344]`
const field = "mt-2 w-full border border-line bg-paper p-3 text-ink"

const asset = (file: string) => `${import.meta.env.BASE_URL}images/${file}.webp`

function Brand({ light = false }: { light?: boolean }) {
  const [failed, setFailed] = useState(false)
  return <Link to="/" aria-label={`${school} home`} className={`inline-flex min-h-14 items-center gap-3 ${light ? "text-gold" : "text-wine"}`}>
    {failed ? <span aria-hidden="true" className="grid size-[53px] shrink-0 place-items-center rounded-full border border-current text-sm font-bold">PSC</span> : <img src={asset("school-logo")} alt="" width={54} height={54} onError={() => setFailed(true)} className="size-[54px] shrink-0 rounded-full bg-white object-cover" />}
    <span className="flex flex-col">
      <span className="font-display text-[27px] leading-[.9] font-bold tracking-[.055em] uppercase">Precedent</span>
      <span className="mt-1.5 text-xs leading-none font-semibold tracking-[.12em] uppercase">School &amp; College</span>
    </span>
  </Link>
}

function Header() {
  const { pathname } = useLocation()
  const [section, setSection] = useState("home")
  useEffect(() => {
    if (pathname !== "/") return
    let frameId = 0
    const update = () => {
      let current = "home"
      const threshold = window.matchMedia("(min-width: 1024px)").matches ? 122 : 48
      for (const { id } of links) {
        const element = document.getElementById(id)
        if (element && element.getBoundingClientRect().top <= threshold) current = id
      }
      setSection(current)
    }
    const onScroll = () => {
      cancelAnimationFrame(frameId)
      frameId = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      cancelAnimationFrame(frameId)
    }
  }, [pathname])
  return <header className="relative z-20 border-b border-line bg-paper lg:sticky lg:top-0">
      <div className={`${frame} flex min-h-[72px] flex-wrap items-center justify-between gap-x-5 lg:min-h-[88px]`}>
        <Brand />
        <nav aria-label="Main navigation" className="order-last grid w-full grid-cols-3 gap-x-3 border-t border-line pb-1 sm:grid-cols-6 lg:order-none lg:flex lg:w-auto lg:gap-5 lg:border-0 lg:pb-0 xl:gap-7">
          {links.map(({ id, label }) => {
            const active = pathname === "/" ? section === id : pathname === `/${id}`
            return <Link key={id} to={`/#${id}`} aria-current={active ? (pathname === "/" ? "location" : "page") : undefined} className={`flex min-h-11 items-center justify-center whitespace-nowrap border-b-2 px-0.5 py-2 text-sm font-bold hover:border-wine hover:text-wine ${active ? "border-wine text-wine" : "border-transparent text-ink"}`}>{label}</Link>
          })}
        </nav>
        <Link to="/#planner" className={`${inkButton} hidden xl:inline-flex`}>Start Your Journey <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
  </header>
}

function Footer() {
  return <footer className="bg-[#351720] text-paper">
    <div className={`${frame} grid gap-8 py-12 sm:grid-cols-[1fr_1.35fr] sm:items-start`}>
      <div><Brand light /><p className="mt-5 flex items-center gap-2 text-sm"><MapPin size={16} className="text-gold" aria-hidden="true" /> Attock, Punjab, Pakistan</p></div>
      <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-5 sm:grid-cols-3">
        {[...links.map(({ id, label }) => ({ to: `/#${id}`, label })), ...legalLinks].map(({ to, label }) => <Link key={to} to={to} className="flex min-h-11 items-center text-sm hover:text-gold hover:underline">{label}</Link>)}
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-x-5 border-t border-white/25 pt-3 text-sm text-[#f2ded3] sm:col-span-2">
        <p>© {new Date().getFullYear()} {school}.</p>
        <Link to="/#home" className="inline-flex min-h-11 items-center gap-2 hover:text-gold">Back to top <ArrowUp size={16} aria-hidden="true" /></Link>
      </div>
    </div>
  </footer>
}

function Layout() {
  const { pathname, hash, key } = useLocation()
  useEffect(() => {
    const [title, description] = pageInfo[pathname] || ["Page not found", "Return to Precedent School & College."];
    document.title = pathname === "/" ? title : `${title} | ${school}`
    document.querySelector('meta[name="description"]')?.setAttribute("content", description)
  }, [pathname])
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const target = hash ? document.getElementById(hash.slice(1)) : document.getElementById("main-content")
      if (!hash || hash === "#home") window.scrollTo({ top: 0, behavior: "instant" })
      else target?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })
      if (hash || document.activeElement !== document.body) target?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(id)
  }, [pathname, hash, key])
  return <>
    <a href="#main-content" className="sr-only z-50 bg-paper p-3 text-wine focus:fixed focus:top-2 focus:left-2 focus:not-sr-only">Skip to content</a>
    <Header />
    <main id="main-content" tabIndex={-1}><Outlet /></main>
    <Footer />
  </>
}

function Eyebrow({ children, light = false }: { children: string; light?: boolean }) {
  return <div className={`flex items-center gap-3 text-sm font-semibold tracking-[.17em] uppercase ${light ? "text-gold" : "text-wine"}`}>
    <span className="h-px w-8 shrink-0 bg-current" aria-hidden="true" />{children}
  </div>
}

function Photo({ photo }: { photo: SchoolPhoto }) {
  const [failed, setFailed] = useState(false)
  const style = "aspect-[3/2] w-full object-cover"
  if (failed) return <div role="img" aria-label={`${photo.alt} — image unavailable`} className={`${style} flex items-center justify-center bg-[#4d2928] text-gold`}><span className="text-sm">School photo unavailable</span></div>
  return <img className={style} alt={photo.alt} src={asset(photo.file)} loading="lazy" onError={() => setFailed(true)} />
}

function PhotoFigure({ photo }: { photo: SchoolPhoto }) {
  return <figure><Photo photo={photo} /><figcaption className="mt-3 text-sm text-muted">{photo.label}</figcaption></figure>
}

function TextLink({ to, children }: { to: string; children: string }) {
  return <Link to={to} className="inline-flex min-h-11 items-center gap-3 border-b border-wine text-sm font-bold text-wine hover:gap-5 hover:text-[#7c394b] motion-safe:transition-all">{children}<ArrowUpRight size={16} aria-hidden="true" /></Link>
}

function Home() {
  return <>
    <section id="home" tabIndex={-1} className="relative isolate overflow-hidden bg-[#351720] text-paper">
      <div className={`${frame} relative flex flex-col`}>
        <div className="grid items-center gap-10 py-16 md:grid-cols-[1.5fr_.85fr] md:py-22">
        <motion.div initial={{ y: 9 }} animate={{ y: 0 }} transition={{ duration: .4 }}>
          <Eyebrow light>Precedent School &amp; College</Eyebrow>
          <h1 className="mt-6 font-display text-[clamp(3.25rem,7vw,7.15rem)] leading-[.85] font-semibold tracking-[-.045em]">
            An education<br /> <em className="font-medium text-[#f0cb87]">with purpose.</em>
          </h1>
          <p className="mt-7 max-w-[410px] text-base leading-7 text-[#fff4e6] sm:text-lg">Rooted in Attock. Guided by character. Preparing young people to meet the world with confidence.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/#admissions" className={paperButton}>Explore Admissions <ArrowDown size={17} aria-hidden="true" /></Link>
            <Link to="/#about" className={`${button} border border-[#f9ebd6]/65 text-white hover:bg-wine`}>Discover Precedent <ArrowDown size={17} aria-hidden="true" /></Link>
          </div>
        </motion.div>
        <div aria-hidden="true" className="relative mx-auto hidden aspect-[8/9] w-full max-w-[360px] place-items-center self-center rounded-t-full border border-gold/50 bg-wine md:grid">
          <div className="absolute inset-3 rounded-t-full border border-gold/30" />
          <span className="-mt-7 font-display text-[clamp(8rem,19vw,17rem)] leading-none text-gold">P</span>
          <span className="absolute bottom-8 text-xs font-bold tracking-[.25em] text-gold uppercase">Scholarship &amp; character</span>
        </div>
        </div>
        <div className="flex min-h-[61px] items-center justify-between gap-4 border-t border-[#fbebd6]/40">
          <Link to="/#about" className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold tracking-[.07em] text-paper hover:text-gold"><ArrowDown size={17} className="text-gold" aria-hidden="true" /> Scroll to explore</Link>
          <span className="flex items-center gap-2 text-right text-sm font-semibold text-paper"><MapPin size={15} className="text-gold" aria-hidden="true" /> Attock, Punjab</span>
        </div>
      </div>
    </section>
    <About embedded />
    <Academics embedded />
    <CampusLife embedded />
    <Admissions embedded />
    <Contact embedded />
    <section aria-labelledby="website-information" className="border-t border-line bg-[#eee5d6]">
      <div className={`${frame} py-12`}>
        <Eyebrow>Website information</Eyebrow>
        <h2 id="website-information" className="mt-3 font-display text-4xl font-semibold">Privacy and site terms</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">{legalLinks.map(({ to, label, description }) => <div key={to} className="border border-line bg-paper p-5"><TextLink to={to}>{label}</TextLink><p className="mt-3 leading-7 text-muted">{description}</p></div>)}</div>
      </div>
    </section>
  </>
}

function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <section className="relative isolate overflow-hidden bg-wine text-paper">
    <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-[7%] -z-10 hidden -translate-y-1/2 font-display text-[22rem] leading-none text-paper/10 md:block">P</span>
    <div className={`${frame} py-16 md:py-24`}>
      <Eyebrow light>{eyebrow}</Eyebrow>
      <h1 className="mt-5 max-w-4xl font-display text-[clamp(3.4rem,7.5vw,7.5rem)] leading-[.89] font-semibold tracking-[-.045em]">{title}</h1>
      <p className="mt-6 max-w-xl text-base leading-7 text-[#f8eada] sm:text-lg">{description}</p>
    </div>
  </section>
}

function SectionIntro({ id, eyebrow, title, description, embedded }: { id: string; eyebrow: string; title: string; description: string; embedded: boolean }) {
  if (!embedded) return <PageIntro eyebrow={eyebrow} title={title} description={description} />
  return <section id={id} tabIndex={-1} className="border-y border-line bg-[#eee5d6]">
    <div className={`${frame} py-10 md:py-14`}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-4 font-display text-[clamp(2.9rem,6vw,5.35rem)] leading-[.93] font-semibold tracking-[-.04em] text-wine">{title}</h2>
      <p className="mt-4 max-w-xl leading-7 text-muted">{description}</p>
    </div>
  </section>
}

function About({ embedded = false }: { embedded?: boolean }) {
  const principles = [
    ["Scholarship", "Take ideas seriously. Ask better questions, check assumptions, and learn to explain what you think."],
    ["Discipline", "Build habits that make meaningful work possible: attention, preparation and care in the details."],
    ["Character", "Practise courtesy, honesty and responsibility in the small decisions that make up each day."],
  ]
  return <>
    <SectionIntro id="about" embedded={embedded} eyebrow="01 / About Precedent" title="Character comes first." description="An education rooted in Attock, and in the conviction that intellectual ambition and personal responsibility belong together." />
    <section className={`${frame} grid items-center gap-10 py-14 lg:grid-cols-2 lg:gap-16 lg:py-20`}>
      <div><Eyebrow>Our philosophy</Eyebrow><h2 className="mt-4 font-display text-5xl leading-none font-semibold">What we value</h2><ol className="mt-6">{principles.map(([title, copy], i) => <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-3 border-t border-line py-4"><span className="pt-1 text-sm font-bold text-wine">0{i + 1}</span><div><h3 className="font-display text-3xl leading-none font-bold">{title}</h3><p className="mt-2 text-base leading-7 text-muted">{copy}</p></div></li>)}</ol><TextLink to={embedded ? "/#mission" : "/about#mission"}>Read our mission and vision</TextLink></div>
      <PhotoFigure photo={photos.classroom} />
    </section>
    <section id="mission" tabIndex={-1} className="border-t border-line bg-[#eee5d6]">
      <div className={`${frame} grid gap-8 py-14 md:grid-cols-2 md:gap-14`}>
        <div><Eyebrow>Our mission</Eyebrow><h2 className="mt-4 font-display text-4xl font-semibold">Lifelong learners.</h2><p className="mt-2 leading-7 text-muted">The school’s mission is to help students become critical thinkers and compassionate people. It connects academic achievement with creativity, resilience and social responsibility.</p></div>
        <div><Eyebrow>Our vision</Eyebrow><h2 className="mt-4 font-display text-4xl font-semibold">Character in action.</h2><p className="mt-2 leading-7 text-muted">Precedent aims to combine academic excellence and innovation with character development, so students can put what they learn to work in their communities.</p></div>
      </div>
    </section>
  </>
}

function Academics({ embedded = false }: { embedded?: boolean }) {
  return <>
    <SectionIntro id="academics" embedded={embedded} eyebrow="02 / Academics" title="A journey in learning." description="The goal changes as students grow: from developing confidence, to thinking independently, to finding direction." />
    <section className={`${frame} py-14 lg:py-20`}>
      <Eyebrow>From school to college</Eyebrow>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {paths.map(({ title, short, icon: Icon, grades, detail }, i) => <article key={title} className="flex flex-col border border-line p-6 sm:p-8"><div className="flex justify-between text-wine"><Icon size={28} aria-hidden="true" /><span className="text-sm font-bold">0{i + 1}</span></div><h3 className="mt-7 font-display text-4xl leading-none font-semibold">{title}</h3><p className="mt-3 text-sm font-bold text-wine">{grades}</p><p className="mt-2 mb-5 flex-1 leading-7 text-muted">{detail}</p><div><TextLink to={`${embedded ? "/" : "/admissions"}?stage=${short}#planner`}>Plan your next step</TextLink></div></article>)}
      </div>
      <p className="mt-7 max-w-2xl text-base leading-7 text-muted">Confirm current grade availability, subjects and entry requirements directly with the school.</p>
    </section>
    <section className={`${frame} grid items-center gap-8 pb-16 md:grid-cols-2 md:gap-14`}>
      <PhotoFigure photo={photos.lab} />
      <div><Eyebrow>Learning spaces</Eyebrow><h2 className="mt-4 font-display text-5xl font-semibold">Beyond the textbook.</h2><p className="mt-3 max-w-md leading-7 text-muted">The school’s photos show a computer lab and a library reading area. On a visit, ask how students use each space and which activities are available for their year group.</p><div className="mt-4"><TextLink to={embedded ? "/#gallery" : "/campus-life#gallery"}>See the campus gallery</TextLink></div></div>
    </section>
  </>
}

function CampusLife({ embedded = false }: { embedded?: boolean }) {
  const [category, setCategory] = useState("All photos")
  const filters = ["All photos", "Learning", "Facilities", "Activities"]
  const gallery = Object.values(photos).filter((photo) => category === "All photos" || photo.category === category)
  const topics = [
    ["Sports and outdoor play", "The school lists a sports ground, and its photos show children at the playground and taking part in organised outdoor activities. Ask the school which activities are available by age group."],
    ["Facilities and first aid", "The published facilities list includes first aid, security cameras and a backup generator. Ask the office how these facilities are used during the school day."],
    ["School transport", "The school’s transport page lists Jasiyan, Dhok Sharfa and Baryar. Check with the office for current routes, pickup points, capacity and charges."],
  ]
  return <>
    <SectionIntro id="campus-life" embedded={embedded} eyebrow="03 / Campus life" title="Beyond the classroom." description="School is also where young people learn how to contribute, collaborate and make room for others." />
    <section className={`${frame} grid items-start gap-10 py-14 lg:grid-cols-2 lg:gap-16 lg:py-20`}>
      <PhotoFigure photo={photos.playground} />
      <div><Eyebrow>The school day</Eyebrow><h2 className="mt-4 font-display text-5xl leading-none font-semibold">Room to grow.</h2><div className="mt-6 divide-y divide-line border-y border-line">{topics.map(([label, body]) => <details className="group" key={label}><summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold">{label}<Plus size={17} className="shrink-0 text-wine group-open:hidden" aria-hidden="true" /><Minus size={17} className="hidden shrink-0 text-wine group-open:block" aria-hidden="true" /></summary><p className="pb-4 leading-7 text-muted">{body}</p></details>)}</div><div className="mt-5"><TextLink to={embedded ? "/#gallery" : "/campus-life#gallery"}>Browse campus photos</TextLink></div></div>
    </section>
    <section id="gallery" tabIndex={-1} className="border-t border-line bg-[#eee5d6]">
      <div className={`${frame} py-14 lg:py-20`}>
        <Eyebrow>Campus gallery</Eyebrow>
        <h2 className="mt-4 font-display text-5xl font-semibold">Life at Precedent.</h2>
        <div role="group" aria-label="Filter campus photos" className="mt-5 flex flex-wrap gap-2">
          {filters.map((filter) => <button key={filter} type="button" aria-pressed={category === filter} onClick={() => setCategory(filter)} className={`${button} border border-wine ${category === filter ? "bg-wine text-white" : "text-wine hover:bg-paper"}`}>{filter}</button>)}
        </div>
        <p role="status" className="mt-4 text-sm text-muted">{gallery.length} {gallery.length === 1 ? "photo" : "photos"}</p>
        <div className="mt-4 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">{gallery.map((photo) => <PhotoFigure key={photo.file} photo={photo} />)}</div>
      </div>
    </section>
  </>
}

function Admissions({ embedded = false }: { embedded?: boolean }) {
  const location = useLocation()
  const requested = new URLSearchParams(location.search).get("stage")
  const [stage, setStage] = useState("")
  const [arrangement, setArrangement] = useState("Admissions conversation")
  const [plan, setPlan] = useState<{ stage: string; tasks: string[] } | null>(null)
  useEffect(() => {
    setStage(paths.some((path) => path.short === requested) ? requested! : "")
    setPlan(null)
  }, [requested])
  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const pathway = paths.find((path) => path.short === stage)
    if (!pathway) return
    setPlan({ stage: pathway.title, tasks: [
      `Ask which places and entry dates are available for ${pathway.title.toLowerCase()}.`,
      stage === "College" ? "Confirm subject combinations and any prior qualifications the school asks for." : "Confirm grade placement and ask which school records to bring.",
      arrangement === "Campus visit" ? "Confirm visiting hours and whether an appointment is needed before travelling." : "Ask about fees, required documents and the next step in the process.",
    ] })
  }
  function downloadPlan() {
    if (!plan) return
    const url = URL.createObjectURL(new Blob([`${school}\n${plan.stage} — Admissions checklist\n\n${plan.tasks.map((task) => `- ${task}`).join("\n")}\n\nThis is a planning aid, not an application or booking.\n`], { type: "text/plain;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = "precedent-admissions-checklist.txt"
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <>
    <SectionIntro id="admissions" embedded={embedded} eyebrow="04 / Admissions" title="Your next chapter." description="Use the planner below to prepare for a conversation about joining Precedent School & College." />
    <section id="planner" tabIndex={-1} className={`${frame} grid gap-10 py-14 lg:grid-cols-[1.1fr_.9fr] lg:gap-16 lg:py-20`}>
      <div>
        <Eyebrow>Admissions planner</Eyebrow>
        <h2 className="mt-4 font-display text-5xl leading-none font-semibold">Prepare a checklist.</h2>
        <p className="mt-4 leading-7 text-muted">Create a checklist to take with you. Nothing is sent to the school, and this does not apply for a place or book a visit.</p>
        <form onSubmit={prepare} className="mt-6 grid gap-5 border border-line p-5 sm:p-7">
          <label className="text-sm font-semibold">Stage of learning<select required value={stage} onChange={(event) => { setStage(event.target.value); setPlan(null) }} className={field}><option value="" disabled>Select a stage</option>{paths.map((path) => <option key={path.short} value={path.short}>{path.title}</option>)}</select></label>
          <label className="text-sm font-semibold">What are you preparing for?<select value={arrangement} onChange={(event) => { setArrangement(event.target.value); setPlan(null) }} className={field}><option>Admissions conversation</option><option>Campus visit</option></select></label>
          <div><button className={inkButton} type="submit">Create my checklist <ArrowRight size={17} aria-hidden="true" /></button></div>
        </form>
        <div role="status" className={plan ? "mt-5 border-l-2 border-wine bg-[#eee5d6] p-5 sm:p-7" : "sr-only"}>
          {plan && <><h3 className="font-display text-3xl font-bold text-wine">{plan.stage} checklist</h3><ul className="mt-3 list-disc space-y-2 pl-5 leading-7">{plan.tasks.map((task) => <li key={task}>{task}</li>)}</ul><button type="button" onClick={downloadPlan} className={`${inkButton} mt-5`}><ArrowDownToLine size={17} aria-hidden="true" /> Download checklist</button></>}
        </div>
      </div>
      <div>
        <h2 className="font-display text-4xl font-semibold">Common questions</h2>
        <div className="mt-4 divide-y divide-line border-y border-line">{faqs.map(([question, answer]) => <details key={question} className="group"><summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold">{question}<Plus size={17} className="shrink-0 text-wine group-open:hidden" aria-hidden="true" /><Minus size={17} className="hidden shrink-0 text-wine group-open:block" aria-hidden="true" /></summary><p className="pb-4 leading-7 text-muted">{answer}</p></details>)}</div>
        <div className="mt-5"><TextLink to={embedded ? "/#contact" : "/contact"}>Visit &amp; contact information</TextLink></div>
        <div className="mt-8 border-t border-line pt-5">
          <h3 className="font-display text-3xl font-bold">Fees and uniform</h3>
          <p className="mt-2 leading-7 text-muted">The reference site publishes fees and uniform guidance. Confirm current costs and requirements with the school before making any payment or purchase.</p>
          <ul className="mt-3 flex flex-wrap gap-x-5">
            {[["Published fee schedule", "feestructure2.html"], ["Published uniform guide", "images/uniform.jpg"]].map(([label, path]) => <li key={path}><a href={reference + path} className="inline-flex min-h-11 items-center gap-2 font-semibold text-wine underline">{label} <ArrowUpRight size={16} aria-hidden="true" /></a></li>)}
          </ul>
        </div>
      </div>
    </section>
  </>
}

function Contact({ embedded = false }: { embedded?: boolean }) {
  return <>
    <SectionIntro id="contact" embedded={embedded} eyebrow="05 / Visit & contact" title="Rooted in Attock." description="Find Precedent School & College in Attock, Punjab, Pakistan." />
    <section className={`${frame} grid gap-8 py-14 lg:grid-cols-2 lg:py-20`}>
      <div className="border border-line p-7 sm:p-10"><MapPin size={27} className="text-wine" aria-hidden="true" /><h2 className="mt-4 font-display text-4xl font-bold">{school}</h2><p className="mt-2 leading-7 text-muted">Attock, Punjab, Pakistan</p><a href={mapUrl} target="_blank" rel="noreferrer" className={`${inkButton} mt-5`}>Search Google Maps <ArrowUpRight size={17} aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span></a></div>
      <div className="self-center"><Eyebrow>School office</Eyebrow><h2 className="mt-4 font-display text-4xl font-semibold">Get in touch.</h2><p className="mt-3 max-w-md leading-7 text-muted">Check visiting hours, admissions availability or transport arrangements before travelling.</p>
        <ul className="mt-4 divide-y divide-line border-y border-line">{contacts.map(({ title, label, href, icon: Icon }) => <li key={title}><a href={href} className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2.5 text-sm text-wine hover:underline"><span className="flex items-center gap-2 font-bold"><Icon size={16} aria-hidden="true" />{title}</span><span>{label}</span></a></li>)}</ul>
        <div className="mt-4"><TextLink to={embedded ? "/#planner" : "/admissions#planner"}>Prepare for admissions</TextLink></div>
      </div>
    </section>
    <div className={`${frame} pb-10`}><a href={`${import.meta.env.BASE_URL}precedent-website.zip`} download className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-wine underline"><ArrowDownToLine size={16} aria-hidden="true" /> Download website source (ZIP)</a></div>
  </>
}

const policies = {
  privacy: {
    title: "Privacy Policy",
    intro: "This policy explains what happens when you use this website. It does not cover school records or services you access outside the site.",
    items: [
      ["Admissions checklist", "The planner asks only for a learning stage and what you are preparing for. It creates the checklist in your browser. This site does not send your choices to the school or store them in an account. If you download the checklist, a copy stays on your device until you delete it."],
      ["Hosting and external services", "The site itself does not set tracking cookies or include an analytics script. The hosting provider may record technical request data. This site loads fonts from Google Fonts; external links such as Google Maps, WhatsApp and the school’s reference site are governed by their own privacy practices."],
      ["Contacting the school", "If you call, email or message the school, the information you choose to share goes directly to the school through that channel. Ask the office how to send any confidential student records before sharing them."],
    ],
  },
  terms: {
    title: "Terms & Conditions",
    intro: "These terms explain how to use the information and planning tools on this website.",
    items: [
      ["School information", "Programme details, fees, routes and visiting arrangements can change. Confirm current information directly with the school before applying, paying, purchasing a uniform or travelling."],
      ["Admissions and visits", "A checklist is a planning aid only. It is not an application, offer of admission, payment or confirmed appointment."],
      ["External links", "Links to other sites are provided for reference. Those sites operate under their own terms and may change or remove their content."],
    ],
  },
}

function PolicyPage({ kind }: { kind: keyof typeof policies }) {
  const { title, intro, items } = policies[kind]
  return <>
    <PageIntro eyebrow="Website information" title={title} description={intro} />
    <div className={`${frame} py-12 md:py-16`}>
      <div className="max-w-3xl">
        {items.map(([heading, copy]) => <section className="border-b border-line py-6 first:pt-0" key={heading}><h2 className="font-display text-3xl font-bold text-wine">{heading}</h2><p className="mt-2 leading-7 text-muted">{copy}</p></section>)}
        <div className="mt-5 flex flex-wrap gap-x-7"><TextLink to="/#contact">Contact the school</TextLink><TextLink to="/#home">Back to home</TextLink></div>
      </div>
    </div>
  </>
}

function NotFound() {
  return <>
    <PageIntro eyebrow="404 / Page not found" title="A different direction." description="This page may have moved or the address may be incorrect." />
    <div className={`${frame} py-12`}><Link to="/" className={inkButton}><ArrowLeft size={17} aria-hidden="true" /> Back to home</Link></div>
  </>
}

const router = createBrowserRouter([
  { Component: Layout, children: [
    { index: true, Component: Home },
    { path: "about", Component: About },
    { path: "academics", Component: Academics },
    { path: "campus-life", Component: CampusLife },
    { path: "admissions", Component: Admissions },
    { path: "contact", Component: Contact },
    { path: "privacy-policy", element: <PolicyPage kind="privacy" /> },
    { path: "terms-and-conditions", element: <PolicyPage kind="terms" /> },
    { path: "*", Component: NotFound },
  ] },
], { basename: import.meta.env.BASE_URL })

export default function App() {
  return <MotionConfig reducedMotion="user"><RouterProvider router={router} /></MotionConfig>
}
