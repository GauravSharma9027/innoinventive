import { Outlet, useLocation } from 'react-router-dom'
// Original Header kept safe at ../components/header/Header
import Header2 from '../components/header/Header2'
// Alternate modern Footer2 kept safe at ../components/footer/Footer2
import Footer from '../components/footer/Footer'
import AutomationStudioPopup from '../components/automation/AutomationStudioPopup'

const Layout = () => {
    const location = useLocation()
    const isAutomationStudio = location.pathname.startsWith('/automation-studio')

    return (
        <>
            <Header2 />
            <main
                className={
                    isAutomationStudio
                        ? 'flex flex-col min-h-[100dvh] lg:h-[100dvh] lg:overflow-hidden bg-[#030E22] text-white pt-24'
                        : 'flex flex-col min-h-screen bg-[#061633] text-white pt-24'
                }
            >
                <Outlet />
            </main>
            {!isAutomationStudio && <Footer />}
            <AutomationStudioPopup />
        </>
    )
}

export default Layout