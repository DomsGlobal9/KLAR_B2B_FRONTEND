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

            {/* Header Nav - MOVED OUTSIDE the absolute positioned overlay */}
            <header
                className="w-full bg-transparent relative z-20"
                style={{ height: "59.62px" }}
            >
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
                            className="text-white text-[15px] font-medium tracking-wide hover:opacity-70 transition-opacity duration-200 whitespace-nowrap"
                        >
                            Destinations
                        </a>
                        <a
                            href="/experiences"
                            className="text-white text-[15px] font-medium tracking-wide hover:opacity-70 transition-opacity duration-200 whitespace-nowrap"
                        >
                            Experiences
                        </a>
                    </nav>

                    {/* Center Logo */}
                    <div className="absolute inset-x-0 flex justify-center pointer-events-none">
                        <a href="/dashboard" aria-label="Klar Travel Home" className="pointer-events-auto">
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
                            href="/contact-us"
                            className="text-white text-[15px] font-medium tracking-wide hover:opacity-70 transition-opacity duration-200 whitespace-nowrap"
                        >
                            Contact Us
                        </a>
                        <a
                            href="/about-us"
                            className="text-white text-[15px] font-medium tracking-wide hover:opacity-70 transition-opacity duration-200 whitespace-nowrap"
                        >
                            About Us
                        </a>
                        <a
                            href="/b2b"
                            className="text-white text-[15px] font-medium tracking-wide hover:opacity-70 transition-opacity duration-200 whitespace-nowrap"
                        >
                            Login
                        </a>
                    </nav>
                </div>
            </header>

            {/* Centered "Contact Us" title */}
            <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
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
                    className="pointer-events-none"
                >
                    Contact Us
                </h1>
            </div>
        </div>
    );
};

export default ContactUsHero;