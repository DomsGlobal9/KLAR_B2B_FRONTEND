import React from "react";

const AboutUsHeading: React.FC = () => {
    return (
        <div className="w-full px-[45px] mt-8 md:mt-12 xl:mt-16 2xl:mt-24">
            {/* Heading Row */}
            
            <section className="flex items-center justify-between w-full">
                {/* Left — "ABOUT US" large gradient heading, always left-aligned */}
                <h1
                    className="text-left shrink-0"
                    style={{
                        fontFamily: "'Playfair Display', serif",
                        fontWeight: 500,
                        fontSize: "clamp(48px, 8vw, 108px)",
                        lineHeight: 0.9,
                        letterSpacing: "-2.7px",
                        textTransform: "uppercase",
                        background: "linear-gradient(90deg, #272E7C 0%, #050B4B 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                        margin: 0,
                        padding: 0,
                        whiteSpace: "nowrap",
                    }}
                >
                    About Us
                </h1>

                {/* Right — subtitle text, always right-aligned */}
                <p
                    className="text-right ml-8"
                    style={{
                        fontFamily: "'DM Sans', sans-serif",
                        fontWeight: 400,
                        fontSize: "clamp(14px, 1.25vw, 18px)",
                        lineHeight: "29.25px",
                        letterSpacing: "0px",
                        color: "#57534D",
                        margin: 0,
                        maxWidth: "340px",
                    }}
                >
                    A trusted travel partner delivering seamless journeys across the world.
                </p>
            </section>

            {/* Hero Image — same width as heading row, responsive height */}
            <div className="w-full mt-6 md:mt-8 xl:mt-10">
                <img
                    src="/About-US/Heading.jpg"
                    alt="About Us Hero"
                    className="w-full object-cover"
                    style={{
                        height: "clamp(220px, 41.7vw, 562.5px)",
                        borderRadius: "18px",
                    }}
                />
            </div>
        </div>
    );
};

export default AboutUsHeading;