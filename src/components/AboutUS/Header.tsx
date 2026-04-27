import React from "react";

const Header: React.FC = () => {
    return (
        <header
            className="w-full bg-white border-b border-gray-100 relative"
            style={{ height: "59.62px" }}
        >
            {/* Logo — absolutely centered in header on all screen sizes */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <a href="/dashboard" aria-label="Klar Travel Home" className="pointer-events-auto">
                    <img
                        src="/logo/klarLogo.png"
                        alt="Klar Travel"
                        className="h-9 w-auto object-contain"
                    />
                </a>
            </div>

            {/* Left & Right nav — logo centered independently via absolute layer above */}
            <div
                className="relative flex items-center justify-between h-full"
                style={{
                    paddingLeft: "100.13px",
                    paddingRight: "100.13px",
                }}
            >
                {/* Left Nav */}
                <nav className="flex items-center gap-10">
                    <a
                        href="/destinations"
                        className="text-[#0D0D2B] text-[15px] font-medium tracking-wide hover:opacity-70 transition-opacity duration-200 whitespace-nowrap"
                    >
                        Destinations
                    </a>
                    <a
                        href="/experiences"
                        className="text-[#0D0D2B] text-[15px] font-medium tracking-wide hover:opacity-70 transition-opacity duration-200 whitespace-nowrap"
                    >
                        Experiences
                    </a>
                </nav>

                {/* Right Nav */}
                <nav className="flex items-center gap-10">
                    <a
                        href="/contact-us"
                        className="text-[#0D0D2B] text-[15px] font-medium tracking-wide hover:opacity-70 transition-opacity duration-200 whitespace-nowrap"
                    >
                        Contact Us
                    </a>
                    <a
                        href="/about-us"
                        className="text-[#0D0D2B] text-[15px] font-medium tracking-wide hover:opacity-70 transition-opacity duration-200 whitespace-nowrap"
                    >
                        About Us
                    </a>
                    <a
                        href="/b2b"
                        className="text-[#0D0D2B] text-[15px] font-medium tracking-wide hover:opacity-70 transition-opacity duration-200 whitespace-nowrap"
                    >
                        Login
                    </a>
                </nav>
            </div>
        </header>
    );
};

export default Header;