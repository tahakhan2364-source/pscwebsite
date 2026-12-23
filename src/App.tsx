import { createBrowserRouter, RouterProvider, type RouteObject } from "react-router"
import { campuses } from "./campus"
import Shell from "./Shell"
import { AboutUs, Achievements, History, Messages, Staff, VisionMission, WhyUs } from "./pages/About"
import { Classes, StagePage } from "./pages/Academics"
import { Fees, Planner, Questions } from "./pages/Admissions"
import { Facilities, Gallery } from "./pages/CampusLife"
import Contact from "./pages/Contact"
import Home from "./pages/Home"
import { Downloads, Events, NewsList, NewsStory } from "./pages/News"
import { NotFound, Policy } from "./pages/Policy"
import Section from "./pages/Section"

// Every page is already in the browser, so moving between pages or campuses never reloads the site.
const pages: RouteObject[] = [
  { index: true, Component: Home },
  { path: "about", element: <Section key="about" id="about" />, children: [
    { index: true, Component: AboutUs },
    { path: "vision-mission", Component: VisionMission },
    { path: "why-us", Component: WhyUs },
    { path: "history", Component: History },
    { path: "messages", Component: Messages },
    { path: "achievements", Component: Achievements },
    { path: "staff", Component: Staff },
  ] },
  { path: "academics", element: <Section key="academics" id="academics" />, children: [
    { index: true, Component: Classes },
    { path: ":stage", Component: StagePage },
  ] },
  { path: "campus-life", element: <Section key="campus-life" id="campus-life" />, children: [
    { index: true, Component: Facilities },
    { path: "gallery", Component: Gallery },
  ] },
  { path: "admissions", element: <Section key="admissions" id="admissions" />, children: [
    { index: true, Component: Planner },
    { path: "fees", Component: Fees },
    { path: "questions", Component: Questions },
  ] },
  { path: "news", element: <Section key="news" id="news" />, children: [
    { index: true, Component: NewsList },
    { path: "events", Component: Events },
    { path: "downloads", Component: Downloads },
    { path: ":id", Component: NewsStory },
  ] },
  { path: "contact", Component: Contact },
  { path: "privacy-policy", element: <Policy key="privacy" kind="privacy" /> },
  { path: "terms-and-conditions", element: <Policy key="terms" kind="terms" /> },
  { path: "*", Component: NotFound },
]

const router = createBrowserRouter([
  { Component: Shell, children: [...pages, ...campuses.filter((c) => c.base).map((c) => ({ path: c.base, children: pages }))] },
], { basename: import.meta.env.BASE_URL })

export default function App() {
  return <RouterProvider router={router} />
}
