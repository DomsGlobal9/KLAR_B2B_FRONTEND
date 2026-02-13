import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

export default function Layout() {
    const location = useLocation();
    const isHomePage = location.pathname === '/';

    return (
        <div className="min-h-screen flex flex-col">
            {/* Don't show header on home page since HeroSection has its own nav */}
            {!isHomePage && <Header />}

            <main className="flex-1">
                <Outlet />
            </main>

            <Footer />
        </div>
    );
}
