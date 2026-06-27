import React from "react";

const AboutUsHeading: React.FC = () => {
    return (
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-[45px] mt-6 sm:mt-8 md:mt-12 lg:mt-16 xl:mt-20 2xl:mt-24">
            {/* Heading Row */}
            <section className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full gap-4 sm:gap-6 md:gap-8">
                {/* Left — "ABOUT US" large gradient heading */}
                <h1
                    className="text-left w-full sm:w-auto"
                    style={{
                        fontFamily: "'Playfair Display', serif",
                        fontWeight: 500,
                        fontSize: "clamp(36px, 10vw, 108px)",
                        lineHeight: 0.9,
                        letterSpacing: "-1.5px",
                        textTransform: "uppercase",
                        background: "linear-gradient(90deg, #272E7C 0%, #050B4B 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                        margin: 0,
                        padding: 0,
                    }}
                >
                    About Us
                </h1>

                {/* Right — subtitle text */}
                <p
                    className="text-left sm:text-right w-full sm:w-auto sm:ml-4 md:ml-6 lg:ml-8"
                    style={{
                        fontFamily: "'DM Sans', sans-serif",
                        fontWeight: 400,
                        fontSize: "clamp(13px, 1.8vw, 18px)",
                        lineHeight: "1.6",
                        letterSpacing: "0px",
                        color: "#57534D",
                        margin: 0,
                        maxWidth: "100% sm:max-w-[280px] md:max-w-[320px] lg:max-w-[340px]",
                    }}
                >
                    A trusted travel partner delivering seamless journeys across the world.
                </p>
            </section>

            {/* Hero Image — responsive */}
            <div className="w-full mt-4 sm:mt-6 md:mt-8 lg:mt-10 xl:mt-12">
                <img
                    src="/About-US/Heading.jpg"
                    alt="About Us Hero"
                    className="w-full object-cover"
                    style={{
                        height: "clamp(180px, 35vw, 562.5px)",
                        borderRadius: "clamp(12px, 1.5vw, 18px)",
                    }}
                    loading="lazy"
                />
            </div>
        </div>
    );
};

export default AboutUsHeading;