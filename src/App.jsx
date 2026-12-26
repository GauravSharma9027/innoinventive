import { Component, lazy, Suspense } from "react"
import { BrowserRouter, Route, Routes } from "react-router-dom"

import Layout from "./Layout/Layout"
import Home from "./pages/home/Home"
import NotFound from "./pages/notFound/NotFound"
import ScrollToTop from "./components/commonSection/ScrollToTop"
import SiteSEO from "./components/seo/SiteSEO"
import { PAGE_SEO } from "./seo/seoConfig"
import { SERVICES_DATA } from "./pages/services/data/servicesData"
import {
  AboutPageSkeleton,
  ContactPageSkeleton,
  LegalPageSkeleton,
  ProjectsPageSkeleton,
  ServicesPageSkeleton,
} from "./components/skeletons/PageSkeletons"

/**
 * Automatically recovers once if a lazy chunk fails after a fresh production deploy
 * (stale chunk hash in an already-open tab), preventing a blank white screen.
 */
function lazyWithRetry(importer, chunkKey) {
  return lazy(() =>
    importer().catch((error) => {
      const storageKey = `innoinventive_chunk_retry_${chunkKey}`
      let alreadyRetried = false
      try {
        alreadyRetried = window.sessionStorage.getItem(storageKey) === "1"
        if (!alreadyRetried) {
          window.sessionStorage.setItem(storageKey, "1")
          window.location.reload()
          return new Promise(() => {})
        }
      } catch {
        // Ignore sessionStorage restrictions in private browsing.
      }
      throw error
    }),
  )
}

const About = lazyWithRetry(() => import("./pages/about/About"), "about")
const Services = lazyWithRetry(() => import("./pages/services/Services"), "services")
const ServiceDetail = lazyWithRetry(() => import("./pages/services/ServiceDetail"), "service-detail")
const AutomationStudio = lazyWithRetry(
  () => import("./pages/automationStudio/AutomationStudio"),
  "automation-studio",
)
const Projects = lazyWithRetry(() => import("./pages/projects/Projects"), "projects")
const ContactUs = lazyWithRetry(() => import("./pages/contact/ContactUs"), "contact")
const PrivacyPolicy = lazyWithRetry(() => import("./pages/Privacy/PrivacyPolicy"), "privacy")
const TermsAndConditions = lazyWithRetry(
  () => import("./pages/termCondition/TermsAndConditions"),
  "terms",
)

const StudioWorkspaceSkeleton = () => (
  <div className="flex min-h-[calc(100dvh-96px)] w-full flex-col bg-[#030E22] text-white">
    <div className="flex h-12 items-center justify-between border-b border-white/[0.08] bg-[#041229] px-4">
      <div className="skeleton-surface h-4 w-56 rounded-md" />
      <div className="skeleton-surface h-7 w-28 rounded-full" />
    </div>
    <div className="flex flex-1 items-center justify-center p-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-cyan-300/30 border-t-cyan-300" />
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan-200/75">
          Loading Automation Studio
        </p>
      </div>
    </div>
  </div>
)

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.error("Route render error:", error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[calc(100dvh-96px)] w-full items-center justify-center bg-[#061633] px-6 py-16 text-white">
          <div className="max-w-md rounded-2xl border border-cyan-300/20 bg-[#04142E] p-6 text-center shadow-2xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-300">
              InnoInventive
            </p>
            <h1 className="mt-2 text-xl font-semibold text-white">
              Something went wrong loading this view
            </h1>
            <p className="mt-2 text-[13px] leading-6 text-blue-100/70">
              A recent site update may have refreshed page assets. Reload to load the latest version.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-full border border-cyan-200/30 bg-gradient-to-r from-[#19D3FF] via-[#1677FF] to-[#7C3CFF] px-6 py-2 text-sm font-semibold text-white"
            >
              Reload Page
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

const PageWithSEO = ({ Component: PageComponent, Fallback, seo }) => {
  return (
    <>
      <SiteSEO seo={seo} />

      <AppErrorBoundary>
        {Fallback ? (
          <Suspense fallback={<Fallback />}>
            <PageComponent />
          </Suspense>
        ) : (
          <PageComponent />
        )}
      </AppErrorBoundary>
    </>
  )
}

const App = () => {
  return (
      <BrowserRouter>
        <ScrollToTop />

        <Routes>
          <Route path="/" element={<Layout />}>
            <Route
              index
              element={<PageWithSEO Component={Home} seo={PAGE_SEO.home} />}
            />

            <Route
              path="home"
              element={<PageWithSEO Component={Home} seo={PAGE_SEO.home} />}
            />

            <Route
              path="about"
              element={
                <PageWithSEO
                  Component={About}
                  Fallback={AboutPageSkeleton}
                  seo={PAGE_SEO.about}
                />
              }
            />

            <Route
              path="services"
              element={
                <PageWithSEO
                  Component={Services}
                  Fallback={ServicesPageSkeleton}
                  seo={PAGE_SEO.services}
                />
              }
            />

            {SERVICES_DATA.map((service) => (
              <Route
                key={service.slug}
                path={`services/${service.slug}`}
                element={
                  <>
                    <SiteSEO seo={PAGE_SEO[`service_${service.slug}`]} />
                    <AppErrorBoundary>
                      <Suspense fallback={<ServicesPageSkeleton />}>
                        <ServiceDetail key={service.slug} service={service} />
                      </Suspense>
                    </AppErrorBoundary>
                  </>
                }
              />
            ))}

            <Route
              path="automation-studio"
              element={
                <PageWithSEO
                  Component={AutomationStudio}
                  Fallback={StudioWorkspaceSkeleton}
                  seo={PAGE_SEO.automationStudio}
                />
              }
            />

            <Route
              path="projects"
              element={
                <PageWithSEO
                  Component={Projects}
                  Fallback={ProjectsPageSkeleton}
                  seo={PAGE_SEO.projects}
                />
              }
            />

            <Route
              path="contact"
              element={
                <PageWithSEO
                  Component={ContactUs}
                  Fallback={ContactPageSkeleton}
                  seo={PAGE_SEO.contact}
                />
              }
            />

            <Route
              path="privacy-policy"
              element={
                <PageWithSEO
                  Component={PrivacyPolicy}
                  Fallback={LegalPageSkeleton}
                  seo={PAGE_SEO.privacyPolicy}
                />
              }
            />

            <Route
              path="terms-and-conditions"
              element={
                <PageWithSEO
                  Component={TermsAndConditions}
                  Fallback={LegalPageSkeleton}
                  seo={PAGE_SEO.terms}
                />
              }
            />

            <Route
              path="*"
              element={<PageWithSEO Component={NotFound} seo={PAGE_SEO.notFound} />}
            />
          </Route>
        </Routes>
      </BrowserRouter>
  )
}

export default App
