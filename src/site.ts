import { asset } from "./data/helpers"
export { asset }

// Content shared by both campuses: learning stages and the menu.
// Each campus has its own details in src/campus.tsx and its own content in src/data or SoftSchool.
export const school = "Precedent School & College"

/** The software credit in the footer. The logo file is in public/images. */
export const software = { name: "SoftSchool", url: "https://thesoftschool.com", logo: "softschool-logo.png" }

export const rupees = (amount: number) => (amount > 0 ? `Rs\u00a0${amount.toLocaleString("en-US")}` : "Ask the office")

export type SchoolPhoto = { file: string; alt: string; label: string; category: "Learning" | "Campus" | "Activities" }
export const photos = {
  library: { file: "library", alt: "Girls reading together at a library table, with bookshelves behind them", label: "Reading together in the library", category: "Learning" },
  classroom: { file: "classroom", alt: "Students in uniform seated in rows in a decorated classroom", label: "Inside a classroom", category: "Learning" },
  lab: { file: "computer-lab", alt: "Desktop computers along three sides of the computer lab", label: "The computer lab", category: "Learning" },
  exam: { file: "school-gathering", alt: "Students writing at individual desks set out on the school grounds", label: "Writing papers on the school grounds", category: "Learning" },
  karate: { file: "karate-class", alt: "Karate students lined up on the grass with their instructor", label: "The karate class with their instructor", category: "Activities" },
  outdoor: { file: "outdoor-activities", alt: "Students practising karate moves in two rows on the lawn", label: "Karate practice on the lawn", category: "Activities" },
  garden: { file: "garden-break", alt: "Students sitting in groups on the school lawn", label: "Break time in the garden", category: "Activities" },
  playground: { file: "playground", alt: "Children on a giraffe-shaped slide in the school garden", label: "The giraffe slide", category: "Campus" },
  swings: { file: "swings", alt: "Blue and white swings in the school playground", label: "Swings in the playground", category: "Campus" },
  branchPlay: { file: "branch-play-area", alt: "A covered swing and a seesaw in the school yard", label: "The play area", category: "Campus" },
  branchStudents: { file: "branch-students", alt: "Five boys in uniform holding small plants", label: "Students with plants for the garden", category: "Activities" },
  branchSpeakers: { file: "branch-speakers", alt: "Boys in a line, the first speaking into a microphone", label: "Speaking at assembly", category: "Activities" },
  branchExam: { file: "branch-exam", alt: "Students writing at desks in the school yard", label: "Students writing their papers", category: "Learning" },
} satisfies Record<string, SchoolPhoto>

export type Stage = { slug: string; title: string; short: string; grades: string; summary: string; detail: string[]; ask: string[]; photo: SchoolPhoto }
export const stages: Stage[] = [
  {
    slug: "foundational", title: "Foundational years", short: "Foundations", grades: "Montessori, Nursery and Prep", photo: photos.playground,
    summary: "Language, number sense, observation and the pleasure of asking questions.",
    detail: ["Children build confidence through language, number sense, observation and play. The aim is a child who is glad to come to school and unafraid to ask.", "The garden, slide and swings are part of the day, and the staff list includes Montessori diploma holders."],
    ask: ["What age does my child need to be for Montessori, Nursery or Prep?", "How long is the school day for the youngest classes?", "Can my child spend some time in the class before joining?"],
  },
  {
    slug: "school", title: "School years", short: "School", grades: "Class 1 to Class 10", photo: photos.classroom,
    summary: "Close reading, steady study habits and growing independence.",
    detail: ["Students develop independence through close reading, thoughtful discussion and consistent study habits. Nazra Quran lessons are compulsory.", "Weekly, monthly and term tests are followed by progress reports, so families can see how a child is doing during the year.", "In Class 9, students choose between Biology and Computer Science."],
    ask: ["Which class will my child be placed in, and is there a test?", "Is there space in that class this session?", "Which records from the previous school do you need?"],
  },
]

export type NavChild = { to: string; label: string; hint: string }
export type NavSection = { id: string; to: string; label: string; title: string; intro: string; children: NavChild[] }
export const sections: NavSection[] = [
  { id: "about", to: "/about", label: "About", title: "About the school", intro: "A school in Attock where study and personal responsibility belong together.", children: [
    { to: "/about", label: "About us", hint: "Who we are and what we value" },
    { to: "/about/why-us", label: "Why us", hint: "What families choose us for" },
    { to: "/about/vision-mission", label: "Vision and mission", hint: "What we are working towards" },
    { to: "/about/history", label: "History", hint: "How we began, and our founders" },
    { to: "/about/messages", label: "Leadership messages", hint: "From the principal and director" },
    { to: "/about/staff", label: "Our staff", hint: "Management and teachers" },
    { to: "/about/achievements", label: "Achievements", hint: "Awards and results" },
  ] },
  { id: "academics", to: "/academics", label: "Academics", title: "Academics", intro: "From Montessori to Class 10, the goal grows with the student.", children: [
    { to: "/academics", label: "Classes and fees", hint: "Every class and its standard fee" },
    ...stages.map((s) => ({ to: `/academics/${s.slug}`, label: s.title, hint: s.grades })),
  ] },
  { id: "campus-life", to: "/campus-life", label: "Campus life", title: "Campus life", intro: "Our facilities, and pictures from around the school.", children: [
    { to: "/campus-life", label: "Facilities", hint: "Rooms, grounds and safety" },
    { to: "/campus-life/gallery", label: "Photos and videos", hint: "Pictures from around the school" },
  ] },
  { id: "news", to: "/news", label: "News", title: "News and events", intro: "What is happening at school, and what is coming up.", children: [
    { to: "/news", label: "Latest news", hint: "Announcements and stories" },
    { to: "/news/events", label: "Events", hint: "Dates for the calendar" },
    { to: "/news/downloads", label: "Downloads", hint: "Prospectus and other PDFs" },
  ] },
  { id: "admissions", to: "/admissions", label: "Admissions", title: "Admissions", intro: "See what it costs, prepare your questions, then talk to the office.", children: [
    { to: "/admissions", label: "Admissions planner", hint: "Make a checklist for your child" },
    { to: "/admissions/fees", label: "Fee finder", hint: "What your child's class costs" },
    { to: "/admissions/questions", label: "Common questions", hint: "Documents, visits and the board" },
  ] },
  { id: "contact", to: "/contact", label: "Contact", title: "Contact", intro: "Call before you travel to check visiting hours.", children: [] },
]
export const legalLinks = [
  { to: "/privacy-policy", label: "Privacy policy" },
  { to: "/terms-and-conditions", label: "Terms and conditions" },
]

const descriptions: Record<string, [string, string]> = {
  "/": [`${school} | Attock, Pakistan`, "Admissions, classes, fees, news and campus life at Precedent School & College, Attock. Montessori to Class 10, affiliated with the Federal Board."],
  "/privacy-policy": ["Privacy policy", "How this website handles the admissions planner, contact links and maps."],
  "/terms-and-conditions": ["Terms and conditions", "What to know about using this website."],
}
for (const s of sections) {
  descriptions[s.to] = [s.title, s.intro]
  for (const c of s.children) if (c.to !== s.to) descriptions[c.to] = [c.label, `${c.label} at ${school}, Attock. ${c.hint}.`]
}
export const pageInfo = descriptions
