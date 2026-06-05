import React, { useEffect } from 'react';

const PrivacyPolicy: React.FC = () => {
    useEffect(() => {
        document.title = 'Privacy Policy | Klar Travels';
        window.scrollTo(0, 0);
    }, []);

    return (
        <>
            <div className="min-h-screen bg-white">
                {/* Hero Section */}
                <div className="relative overflow-hidden">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
                        <div>
                            <h1
                                className="mb-4 text-left"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 700,
                                    fontSize: '35px',
                                    lineHeight: '60px',
                                    letterSpacing: '-1px',
                                    color: '#1A1F4D'
                                }}
                            >
                                Privacy Policy
                            </h1>

                            <div className="mb-8">
                                <div
                                    className="text-[#45556C] flex gap-4 flex-wrap"
                                    style={{
                                        fontFamily: "'Outfit', sans-serif",
                                        fontWeight: 400,
                                        fontSize: '16px',
                                        lineHeight: '24px',
                                        letterSpacing: '0px'
                                    }}
                                >
                                    <p>Effective Date: January 1, 2024</p>
                                    <span>|</span>
                                    <p>Last Updated: October 15, 2024</p>
                                </div>
                            </div>

                            <div className="border-t-2 border-[#EAE4DA]/60 mt-4"></div>

                            <p
                                className="text-[#45556C] text-left mb-8"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                At Klar Travels, your privacy is a cornerstone of our commitment to professional legal travel service. This policy outlines how we protect and manage the data entrusted to us.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Content Section */}
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
                    {/* Information We Collect */}
                    <div className="mb-10">
                        <h2
                            className="text-2xl md:text-3xl font-semibold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#7B580D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Information We Collect
                        </h2>
                        <p
                            className="text-[#45556C] mb-4"
                            style={{
                                fontFamily: "'Outfit', sans-serif",
                                fontWeight: 400,
                                fontSize: '18px',
                                lineHeight: '32.4px',
                                letterSpacing: '0px'
                            }}
                        >
                            We collect information that allows us to provide specialized legal and travel advisory services. This data falls into several categories:
                        </p>

                        <ul
                            className="space-y-3 mt-4"
                            style={{
                                fontFamily: "'Outfit', sans-serif",
                                fontWeight: 400,
                                fontSize: '18px',
                                lineHeight: '32.4px',
                                color: '#45556C'
                            }}
                        >
                            <li className="flex items-start gap-3">
                                <span className="text-[#D4AF37] font-bold mt-1">•</span>
                                <span><span className="font-semibold text-[#1A1F4D]">Personal Identification:</span> Full name, date of birth, nationality, and passport details required for visa processing.</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-[#D4AF37] font-bold mt-1">•</span>
                                <span><span className="font-semibold text-[#1A1F4D]">Travel Records:</span> Itineraries, historical travel logs, and future travel intentions as part of our compliance review.</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-[#D4AF37] font-bold mt-1">•</span>
                                <span><span className="font-semibold text-[#1A1F4D]">Financial Information:</span> Payment card details (processed through secure gateways) and billing addresses for consultation fees.</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-[#D4AF37] font-bold mt-1">•</span>
                                <span><span className="font-semibold text-[#1A1F4D]">Technical Data:</span> IP addresses, browser types, and session duration captured via secure site monitoring.</span>
                            </li>
                        </ul>
                    </div>

                    {/* How We Use Your Information */}
                    <div className="mb-10">
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#1A1F4D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            How We Use Your Information
                        </h2>
                        <p
                            className="text-[#45556C] mb-4"
                            style={{
                                fontFamily: "'Outfit', sans-serif",
                                fontWeight: 400,
                                fontSize: '18px',
                                lineHeight: '32.4px',
                                letterSpacing: '0px'
                            }}
                        >
                            Klar Travels utilizes collected data exclusively for high-standard professional functions:
                        </p>
                        <p
                            className="text-[#45556C] mb-4"
                            style={{
                                fontFamily: "'Outfit', sans-serif",
                                fontWeight: 400,
                                fontSize: '18px',
                                lineHeight: '32.4px',
                                letterSpacing: '0px'
                            }}
                        >
                            Processing visa applications, verifying legal compliance with international travel laws, and providing direct counsel regarding your specific travel requirements. We also use aggregated technical data to refine the efficiency of our digital library and consultation platform.
                        </p>

                        {/* Legal Disclaimer Box */}
                        <div
                            className="mt-6 p-4 rounded-lg"
                            style={{
                                backgroundColor: '#FFF8ED',
                                borderLeft: '4px solid #8B4513'
                            }}
                        >
                            <h3
                                className="mb-2"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 600,
                                    fontSize: '18px',
                                    color: '#7B580D'
                                }}
                            >
                                LEGAL DISCLAIMER
                            </h3>
                            <p
                                className="text-[#7B580D]"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '16px',
                                    lineHeight: '28px',
                                    letterSpacing: '0px'
                                }}
                            >
                                Information shared for the purpose of legal compliance is handled with the highest level of confidentiality as mandated by professional travel advisory standards.
                            </p>
                        </div>
                    </div>

                    {/* Sharing of Information */}
                    <div className="mb-10">
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#1A1F4D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Sharing of Information
                        </h2>
                        <p
                            className="text-[#45556C] mb-4"
                            style={{
                                fontFamily: "'Outfit', sans-serif",
                                fontWeight: 400,
                                fontSize: '18px',
                                lineHeight: '32.4px',
                                letterSpacing: '0px'
                            }}
                        >
                            We do not sell your data. Disclosure only occurs when strictly necessary for travel facilitation:
                        </p>

                        <ul
                            className="space-y-3 mt-4"
                            style={{
                                fontFamily: "'Outfit', sans-serif",
                                fontWeight: 400,
                                fontSize: '18px',
                                lineHeight: '32.4px',
                                color: '#45556C'
                            }}
                        >
                            <li className="flex items-start gap-3">
                                <span className="text-[#D4AF37] font-bold mt-1">•</span>
                                <span><span className="font-semibold text-[#1A1F4D]">Governmental Authorities:</span> Providing data to embassies, consulates, and border control agencies as required for your legal documentation.</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-[#D4AF37] font-bold mt-1">•</span>
                                <span><span className="font-semibold text-[#1A1F4D]">Authorized Partners:</span> Collaborating with registered legal practitioners who assist in specific regional requirements.</span>
                            </li>
                        </ul>
                    </div>

                    {/* Decorative Divider */}
                    <div className="border-t border-[#D4AF37]/30 my-12"></div>

                    {/* Contact Section */}
                    <div className="text-center py-8">
                        <p
                            className="text-[#45556C] mb-4"
                            style={{
                                fontFamily: "'Outfit', sans-serif",
                                fontWeight: 400,
                                fontSize: '14px',
                                lineHeight: '24px'
                            }}
                        >
                            For any questions regarding this Privacy Policy, please contact us at:
                        </p>
                        <a
                            href="mailto:privacy@klartravels.com"
                            className="text-[#D4AF37] hover:text-[#B8942F] transition-colors duration-300"
                            style={{
                                fontFamily: "'Outfit', sans-serif",
                                fontWeight: 500,
                                fontSize: '16px'
                            }}
                        >
                            privacy@klartravels.com
                        </a>
                    </div>
                </div>
            </div>
        </>
    );
};

export default PrivacyPolicy;