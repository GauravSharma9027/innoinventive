import { lazy, Suspense } from "react"
import { BrowserRouter, Route, Routes } from "react-router-dom"
import { Helmet, HelmetProvider } from "react-helmet-async"

import Layout from "./Layout/Layout"
import Home from "./pages/home/Home"
import ScrollToTop from "./components/commonSection/ScrollToTop"
import {
  AboutPageSkeleton,
  ContactPageSkeleton,
  LegalPageSkeleton,
  ProjectsPageSkeleton,
  ServicesPageSkeleton,
} from "./components/skeletons/PageSkeletons"

const About = lazy(() => import("./pages/about/About"))
const Services = lazy(() => import("./pages/services/Services"))
const Projects = lazy(() => import("./pages/projects/Projects"))
const ContactUs = lazy(() => import("./pages/contact/ContactUs"))
const PrivacyPolicy = lazy(() => import("./pages/Privacy/PrivacyPolicy"))
const TermsAndConditions = lazy(() => import("./pages/termCondition/TermsAndConditions"))

const SiteSEO = ({ title, description, path }) => {
  const siteUrl = "https://innoinventive.com"
  const canonicalUrl = `${siteUrl}${path}`

  return (
    <Helmet>
      <title>{title}</title>

      <meta name="description" content={description} />

      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:title" content={title} />

      <meta property="og:description" content={description} />

      <meta property="og:url" content={canonicalUrl} />

      <meta property="og:type" content="website" />
    </Helmet>
  )
}

const PageWithSEO = ({ Component, Fallback, title, description, path }) => {
  return (
    <>
      <SiteSEO title={title} description={description} path={path} />

      {Fallback ? (
        <Suspense fallback={<Fallback />}>
          <Component />
        </Suspense>
      ) : (
        <Component />
      )}
    </>
  )
}

const App = () => {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <ScrollToTop />

        <Routes>
          <Route path="/" element={<Layout />}>
            <Route
              index
              element={
                <PageWithSEO
                  Component={Home}
                  title="AI Business Automation Solutions | InnoInventive"
                  description="InnoInventive helps businesses automate workflows with AI-powered solutions, smart integrations, and intelligent automation systems."
                  path="/"
                />
              }
            />

            <Route
              path="home"
              element={
                <PageWithSEO
                  Component={Home}
                  title="AI Business Automation Solutions | InnoInventive"
                  description="Discover intelligent business automation solutions from InnoInventive to streamline workflows and improve productivity."
                  path="/"
                />
              }
            />

            <Route
              path="about"
              element={
                <PageWithSEO
                  Component={About}
                  Fallback={AboutPageSkeleton}
                  title="About Us | InnoInventive"
                  description="Learn about InnoInventive and our approach to intelligent automation, business efficiency, and technology-driven growth."
                  path="/about"
                />
              }
            />

            <Route
              path="services"
              element={
                <PageWithSEO
                  Component={Services}
                  Fallback={ServicesPageSkeleton}
                  title="AI Automation Services | InnoInventive"
                  description="Explore InnoInventive's AI automation, workflow optimization, and custom business automation services."
                  path="/services"
                />
              }
            />

            <Route
              path="projects"
              element={
                <PageWithSEO
                  Component={Projects}
                  Fallback={ProjectsPageSkeleton}
                  title="Our Projects | InnoInventive"
                  description="Explore InnoInventive's projects and discover how intelligent automation can improve business processes."
                  path="/projects"
                />
              }
            />

            <Route
              path="contact"
              element={
                <PageWithSEO
                  Component={ContactUs}
                  Fallback={ContactPageSkeleton}
                  title="Contact Us | InnoInventive"
                  description="Contact InnoInventive to discuss your business automation needs and find the right solution for your goals."
                  path="/contact"
                />
              }
            />

            <Route
              path="privacy-policy"
              element={
                <PageWithSEO
                  Component={PrivacyPolicy}
                  Fallback={LegalPageSkeleton}
                  title="Privacy Policy | InnoInventive"
                  description="Read the InnoInventive Privacy Policy to understand how information is collected, used, and protected."
                  path="/privacy-policy"
                />
              }
            />

            <Route
              path="terms-and-conditions"
              element={
                <PageWithSEO
                  Component={TermsAndConditions}
                  Fallback={LegalPageSkeleton}
                  title="Terms and Conditions | InnoInventive"
                  description="Read the terms and conditions governing the use of the InnoInventive website and services."
                  path="/terms-and-conditions"
                />
              }
            />

            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  )
}

export default App
