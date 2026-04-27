import React from "react";

const ContactUsHero: React.FC = () => {
    return (
        <div
            className="relative w-full overflow-hidden"
            style={{ height: "511px" }}
        >
            {/* Background Image */}
            <img
                src="/Contact-US/Contact-Header.jpg"
                alt="Contact Us background"
                className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Dark overlay for readability */}
            <div className="absolute inset-0" style={{ background: "rgba(10, 15, 50, 0.35)" }} />

            {/* ── Header nav ── */}
            <header
                className="relative z-10 flex items-center justify-between"
                style={{
                    height: "52.99px",
                    top: "38.47px",
                    position: "absolute",
                    width: "100%",
                    paddingLeft: "53.33px",
                    paddingRight: "53.33px",
                }}
            >
                {/* Left Nav */}
                <nav className="flex items-center gap-10">
                    <a
                        href="/destinations"
                        className="text-white text-[15px] font-medium tracking-wide hover:opacity-75 transition-opacity duration-200 whitespace-nowrap"
                        style={{ fontFamily: "'DM Sans', sans-serif" }}
                    >
                        Destinations
                    </a>
                    <a
                        href="/experiences"
                        className="text-white text-[15px] font-medium tracking-wide hover:opacity-75 transition-opacity duration-200 whitespace-nowrap"
                        style={{ fontFamily: "'DM Sans', sans-serif" }}
                    >
                        Experiences
                    </a>
                </nav>

                {/* Center Logo — absolutely centered */}
                <div className="absolute inset-x-0 flex justify-center pointer-events-none">
                    <a href="/" aria-label="Klar Travel Home" className="pointer-events-auto">
                        <img
                            src="/logo/klarLogo.png"
                            alt="Klar Travel"
                            className="h-9 w-auto object-contain"
                        />
                    </a>
                </div>

                {/* Right Nav */}
                <nav className="flex items-center gap-10">
                    <a
                        href="/contact"
                        className="text-white text-[15px] font-medium tracking-wide hover:opacity-75 transition-opacity duration-200 whitespace-nowrap"
                        style={{ fontFamily: "'DM Sans', sans-serif" }}
                    >
                        Contact Us
                    </a>
                    <a
                        href="/about"
                        className="text-white text-[15px] font-medium tracking-wide hover:opacity-75 transition-opacity duration-200 whitespace-nowrap"
                        style={{ fontFamily: "'DM Sans', sans-serif" }}
                    >
                        About Us
                    </a>
                    <a
                        href="/login"
                        className="text-white text-[15px] font-medium tracking-wide hover:opacity-75 transition-opacity duration-200 whitespace-nowrap"
                        style={{ fontFamily: "'DM Sans', sans-serif" }}
                    >
                        Login
                    </a>
                </nav>
            </header>

            {/* ── Centered "Contact Us" title ── */}
            <div className="absolute inset-0 flex items-center justify-center z-10">
                <h1
                    style={{
                        fontFamily: "'Playfair Display', serif",
                        fontWeight: 700,
                        fontSize: "clamp(36px, 4vw, 64px)",
                        color: "#ffffff",
                        margin: 0,
                        letterSpacing: "-1px",
                        textShadow: "0 2px 20px rgba(0,0,0,0.3)",
                    }}
                >
                    Contact Us
                </h1>
            </div>
        </div>
    );
};

export default ContactUsHero;