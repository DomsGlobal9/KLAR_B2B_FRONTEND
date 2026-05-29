export default function LuxuryFeatures() {
    return (
        <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 bg-white/45 backdrop-blur-md rounded-2xl px-8 py-3 -mt-12 shadow-md border border-white/40">

                {/* Card 1 */}
                <div className="flex items-start gap-3">
                    <img
                        src="/images/material-symbols_diamond.png"
                        alt="Luxury"
                        className="w-10 h-10 object-contain mt-3"
                    />

                    <div className="text-left">
                        <h3
                            className="text-[#3A2E2E]"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                fontWeight: 700,
                                fontSize: "16px",
                                lineHeight: "24px",
                            }}
                        >
                            Curated Luxury
                        </h3>

                        <p
                            className="text-[#4B4B4B]"
                            style={{
                                fontFamily: "Inter, sans-serif",
                                fontWeight: 400,
                                fontSize: "15px",
                                lineHeight: "24px",
                            }}
                        >
                            Handpicked premium experiences
                        </p>
                    </div>
                </div>

                {/* Card 2 */}
                <div className="flex items-start gap-3">
                    <img
                        src="/images/Group.png"
                        alt="Service"
                       className="w-10 h-10 object-contain mt-3"
                    />

                    <div className="text-left">
                        <h3
                            className="text-[#3A2E2E]"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                fontWeight: 700,
                                fontSize: "18px",
                                lineHeight: "28px",
                            }}
                        >
                            Personalised Service
                        </h3>

                        <p
                            className="text-[#4B4B4B]"
                            style={{
                                fontFamily: "Inter, sans-serif",
                                fontWeight: 400,
                                fontSize: "13px",
                                lineHeight: "20px",
                            }}
                        >
                            Tailored journeys just for you
                        </p>
                    </div>
                </div>

                {/* Card 3 */}
                <div className="flex items-start gap-3">
                    <img
                        src="/images/Vector.png"
                        alt="Shield"
                        className="w-10 h-10 object-contain mt-3"
                    />

                    <div className="text-left">
                        <h3
                            className="text-[#3A2E2E]"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                fontWeight: 700,
                                fontSize: "16px",
                                lineHeight: "24px",
                            }}
                        >
                            Trusted and Secure
                        </h3>

                        <p
                            className="text-[#4B4B4B]"
                            style={{
                                fontFamily: "Inter, sans-serif",
                                fontWeight: 400,
                                fontSize: "15px",
                                lineHeight: "24px",
                            }}
                        >
                            Secure bookings with peace of mind
                        </p>
                    </div>
                </div>

                {/* Card 4 */}
                <div className="flex items-start gap-3">
                    <img
                        src="/images/bx_support.png"
                        alt="Support"
                        className="w-10 h-10 object-contain mt-3"
                    />

                    <div className="text-left">
                        <h3
                            className="text-[#3A2E2E]"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                fontWeight: 700,
                                fontSize: "18px",
                                lineHeight: "28px",
                            }}
                        >
                            24 / 7 Support
                        </h3>

                        <p
                            className="text-[#4B4B4B]"
                            style={{
                                fontFamily: "Inter, sans-serif",
                                fontWeight: 400,
                                fontSize: "13px",
                                lineHeight: "20px",
                            }}
                        >
                            Dedicated support anytime, anywhere
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
}