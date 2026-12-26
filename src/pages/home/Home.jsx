import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import CTASection from '../../components/commonSection/CTASection'
import Stats from '../../components/commonSection/Stats'
import AutomationExperience from './sections/AutomationExperience'

import FeaturedWork from './sections/FeaturedWork'
import Hero from './sections/Hero'
import HowItWorks from './sections/HowItWorks'
import Services from './sections/Services'
import Testimonials from './sections/Testimonials'

const Home = () => {
    const location = useLocation()

    useEffect(() => {
        if (!location.hash) {
            return undefined
        }

        const targetId = location.hash.slice(1)
        const frame = window.requestAnimationFrame(() => {
            document.getElementById(targetId)?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            })
        })

        return () => window.cancelAnimationFrame(frame)
    }, [location.pathname, location.hash])

    return (
        <div className="flex flex-col items-center justify-center bg-[#061633] text-white">
            <Hero />
            <div className="mt-4 sm:mt-6 w-full">
                <Stats />

            </div>
            <AutomationExperience />

            <Services />

            <HowItWorks />

            <FeaturedWork />

            <Testimonials />
            
            <CTASection/>
        </div>
    )
}

export default Home
