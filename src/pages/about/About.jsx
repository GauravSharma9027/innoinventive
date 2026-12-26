import AboutHero from './sections/AboutHero'
import AboutPrinciples from './sections/AboutPrinciples'
import AboutImpact from './sections/AboutImpact'
import AboutVision from './sections/AboutVision'
import AboutFaq from './sections/AboutFaq'
import CTASection from '../../components/commonSection/CTASection'
import AboutOurJourney from './sections/AboutOurJourney'

const About = () => {
    return (
        <div className="overflow-x-clip">
            <AboutHero/>
            <AboutOurJourney/>
            <AboutPrinciples/>
            <AboutImpact/>
            <AboutVision/>
            <AboutFaq/>
            <CTASection />
        </div>
    )
}

export default About
