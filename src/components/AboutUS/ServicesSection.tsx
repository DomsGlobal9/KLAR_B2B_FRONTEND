import React, { useState } from "react";

type Service = {
    id: string;
    label: string;
    heading: JSX.Element;
    description: string;
    badge: string;
};

const services: Service[] = [
    {
        id: "flights",
        label: "Flights",
        heading: (
            <>
                Tailored <em>Flight Bookings</em>
                <br />
                with Klar Travels
            </>
        ),
        description:
            "Enjoy a seamless flight booking experience tailored to your travel needs. From the best routes and fares to flexible schedules and trusted airlines, we handle every detail so you can fly with ease and confidence.",
        badge: "Perfect for travelers seeking a smooth, reliable, and stress-free journey.",
    },
    {
        id: "hotels",
        label: "Hotels",
        heading: (
            <>
                Curated <em>Hotel Stays</em>
                <br />
                with Klar Travels
            </>
        ),
        description:
            "From boutique escapes to luxury resorts, we source and book accommodations that match your preferences and budget — so every stay feels like home.",
        badge: "Ideal for travelers who value comfort and convenience.",
    },
    {
        id: "visa",
        label: "Visa",
        heading: (
            <>
                Hassle-Free <em>Visa Assistance</em>
                <br />
                with Klar Travels
            </>
        ),
        description:
            "We guide you through every visa requirement and documentation step, ensuring your application is accurate, complete, and submitted on time.",
        badge: "Perfect for travelers who want peace of mind before departure.",
    },
    {
        id: "insurance",
        label: "Insurance",
        heading: (
            <>
                Comprehensive <em>Travel Insurance</em>
                <br />
                with Klar Travels
            </>
        ),
        description:
            "Travel confidently knowing you're covered. We connect you with the right insurance plans for medical emergencies, trip cancellations, and more.",
        badge: "For travelers who prioritise safety and security on every trip.",
    },
];

const ServicesSection: React.FC = () => {
    const [active, setActive] = useState<string>("flights");
    const current = services.find((s) => s.id === active)!;

    return (
        // Outer wrapper: full section height 952.875px, padding 72px top, 54px sides, gap 72px between header and card
        <section
            className="w-full flex flex-col"
            style={{
                paddingTop: "72px",
                paddingLeft: "54px",
                paddingRight: "54px",
                paddingBottom: "20px",
                gap: "72px",
                marginLeft: "45px",
                // keep within viewport on smaller screens
                maxWidth: "calc(100vw - 45px)",
                boxSizing: "border-box",
            }}
        >
            {/* ── Section Header ── */}
            <div className="flex flex-col items-center gap-3">
                <div className="flex items-center gap-2">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="#1B2A6B">
                        <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                    </svg>
                    <span
                        style={{
                            fontFamily: "'DM Sans', sans-serif",
                            fontWeight: 600,
                            fontSize: "12px",
                            letterSpacing: "2px",
                            color: "#1B2A6B",
                            textTransform: "uppercase",
                        }}
                    >
                        Services
                    </span>
                </div>

                <h2
                    style={{
                        fontFamily: "'Playfair Display', serif",
                        fontWeight: 700,
                        fontSize: "clamp(28px, 3.5vw, 52px)",
                        color: "#1B2A6B",
                        margin: 0,
                        textAlign: "center",
                    }}
                >
                    What we offer?
                </h2>

                <p
                    style={{
                        fontFamily: "'DM Sans', sans-serif",
                        fontWeight: 400,
                        fontSize: "clamp(13px, 1vw, 16px)",
                        color: "#78716C",
                        textAlign: "center",
                        maxWidth: "520px",
                        lineHeight: 1.7,
                        margin: 0,
                    }}
                >
                    From individual business trips to complex, multi-city itineraries, we
                    provide the right booking solution tailored to your travel needs.
                </p>
            </div>

            {/* ── Three-column card row: height 562.5px ── */}
            <div
                className="flex w-full"
                style={{
                    height: "562.5px",
                    gap: "24px",
                }}
            >
                {/* LEFT — Tab list (width derived: 317.44px left offset means ~290px wide) */}
                <div
                    className="flex flex-col shrink-0 rounded-3xl"
                    style={{
                        width: "290px",
                        gap: "9px",
                        background: "linear-gradient(180deg, #272E7C 0%, #0C114A 100%)",
                        padding: "18px",
                    }}
                >
                    {services.map((s) => (
                        <button
                            key={s.id}
                            onClick={() => setActive(s.id)}
                            className="w-full text-left rounded-2xl px-6 py-4 transition-all duration-200"
                            style={{
                                fontFamily: "'DM Sans', sans-serif",
                                fontWeight: 600,
                                fontSize: "16px",
                                background:
                                    active === s.id
                                        ? "rgba(255,255,255,0.15)"
                                        : "rgba(255,255,255,0.08)",
                                color: active === s.id ? "#ffffff" : "rgba(255,255,255,0.5)",
                                border: "none",
                                cursor: "pointer",
                                boxShadow:
                                    active === s.id
                                        ? "0 4px 20px rgba(0,0,0,0.3)"
                                        : "none",
                            }}
                        >
                            {s.label}
                        </button>
                    ))}
                </div>

                {/* MIDDLE — Image: width 502px, height 562.5px, border-radius 27px */}
                <div
                    className="shrink-0"
                    style={{
                        width: "502px",
                        height: "562.5px",
                        borderRadius: "27px",
                        overflow: "hidden",
                    }}
                >
                    <img
                        src="/About-US/Service-Middle.jpg"
                        alt="Service scenery"
                        style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                        }}
                    />
                </div>

                {/* RIGHT — Info card: fills remaining space, height 562.5px */}
                <div
                    className="flex-1 flex flex-col justify-center gap-6 p-8"
                    style={{
                        height: "562.5px",
                        background: "#EEF0F8",
                        borderRadius: "27px",
                    }}
                >
                    <h3
                        style={{
                            fontFamily: "'DM Sans', sans-serif",
                            fontWeight: 700,
                            fontSize: "clamp(18px, 1.6vw, 26px)",
                            color: "#1B2A6B",
                            lineHeight: 1.35,
                            margin: 0,
                        }}
                    >
                        {current.heading}
                    </h3>

                    <p
                        style={{
                            fontFamily: "'DM Sans', sans-serif",
                            fontWeight: 400,
                            fontSize: "clamp(12px, 0.9vw, 15px)",
                            color: "#57534D",
                            lineHeight: 1.75,
                            margin: 0,
                        }}
                    >
                        {current.description}
                    </p>

                    {/* Badge */}
                    <div
                        className="flex items-start gap-3 rounded-2xl p-4"
                        style={{ background: "rgba(255,255,255,0.6)" }}
                    >
                        <div
                            className="shrink-0 flex items-center justify-center rounded-full"
                            style={{
                                width: "32px",
                                height: "32px",
                                background: "#1B2A6B",
                                marginTop: "2px",
                            }}
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="#ffffff">
                                <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                            </svg>
                        </div>
                        <p
                            style={{
                                fontFamily: "'DM Sans', sans-serif",
                                fontWeight: 400,
                                fontSize: "clamp(11px, 0.85vw, 14px)",
                                color: "#1B2A6B",
                                lineHeight: 1.6,
                                margin: 0,
                            }}
                        >
                            <strong>{current.badge.split(",")[0]},</strong>
                            {current.badge.includes(",")
                                ? current.badge.slice(current.badge.indexOf(",") + 1)
                                : ""}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ServicesSection;