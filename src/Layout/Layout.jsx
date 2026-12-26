import { Outlet, useLocation } from 'react-router-dom'
import Header from '../components/header/Header'
import Footer from '../components/footer/Footer'
import AutomationStudioPopup from '../components/automation/AutomationStudioPopup'

const Layout = () => {
    const location = useLocation()
    const isAutomationStudio = location.pathname.startsWith('/automation-studio')

    return (
        <>
            <Header />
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