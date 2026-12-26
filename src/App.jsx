import { lazy, Suspense } from "react"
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

const About = lazy(() => import("./pages/about/About"))
const Services = lazy(() => import("./pages/services/Services"))
const ServiceDetail = lazy(() => import("./pages/services/ServiceDetail"))
const AutomationStudio = lazy(() => import("./pages/automationStudio/AutomationStudio"))
const Projects = lazy(() => import("./pages/projects/Projects"))
const ContactUs = lazy(() => import("./pages/contact/ContactUs"))
const PrivacyPolicy = lazy(() => import("./pages/Privacy/PrivacyPolicy"))
const TermsAndConditions = lazy(() => import("./pages/termCondition/TermsAndConditions"))

const PageWithSEO = ({ Component, Fallback, seo }) => {
  return (
    <>
      <SiteSEO seo={seo} />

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
                    <Suspense fallback={<ServicesPageSkeleton />}>
                      <ServiceDetail key={service.slug} service={service} />
                    </Suspense>
                  </>
                }
              />
            ))}

            <Route
              path="automation-studio"
              element={
                <PageWithSEO
                  Component={AutomationStudio}
                  Fallback={ServicesPageSkeleton}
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
