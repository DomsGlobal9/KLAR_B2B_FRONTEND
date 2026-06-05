import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import KlarLogo from '../../../public/logo/klarLogo.png'; // Update with your actual logo path
import Footer2 from '@/components/layout/Footer2';


const PrivacyPolicy: React.FC = () => {
    const navigate = useNavigate();
    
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
                        {/* Logo at top center */}
                        <div className="flex justify-center mb-8">
                            <img
                                src={KlarLogo}
                                alt="Klar Travels Logo"
                                className="h-12 md:h-16 w-auto cursor-pointer hover:opacity-80 transition-opacity duration-300"
                                onClick={() => navigate('/')}
                            />
                        </div>
                        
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
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 md:py-16 md:py-16">
                    {/* Information We Collect */}
                    <div className="-mt-20 mb-10">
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
                                <span className="font-semibold text-[#1A1F4D]">
                                    Personal Identification: Full name, date of birth, nationality, and passport details required for visa processing.
                                </span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-[#D4AF37] font-bold mt-1">•</span>
                                <span className="font-semibold text-[#1A1F4D]">Travel Records: Itineraries, historical travel logs, and future travel intentions as part of our compliance review.</span>
                            </li>

                            <li className="flex items-start gap-3">
                                <span className="text-[#D4AF37] font-bold mt-1">•</span>
                                <span className="font-semibold text-[#1A1F4D]">Financial Information: Payment card details (processed through secure gateways) and billing addresses for consultation fees.</span>
                            </li>

                            <li className="flex items-start gap-3">
                                <span className="text-[#D4AF37] font-bold mt-1">•</span>
                                <span className="font-semibold text-[#1A1F4D]">Technical Data: IP addresses, browser types, and session duration captured via secure site monitoring.</span>
                            </li>
                        </ul>
                    </div>

                    {/* How We Use Your Information */}
                    <div className="mb-10">
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#7B580D',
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
                                color: '#7B580D',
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
                                <span className="font-semibold text-[#1A1F4D]">Governmental Authorities: Providing data to embassies, consulates, and border control agencies as required for your legal documentation.</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-[#D4AF37] font-bold mt-1">•</span>
                                <span className="font-semibold text-[#1A1F4D]">Authorized Partners: Collaborating with registered legal practitioners who assist in specific regional requirements.</span>
                            </li>
                        </ul>
                    </div>

                    <div className="mb-10">
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#7B580D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Data Security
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
                            Klar Travels employs advanced encryption and tonal layering for data protection. Our "Dossier-Grade"
                            security protocols ensure that your sensitive legal documents are stored behind 256-bit AES encryption, with
                            access strictly restricted to your primary consultant.
                        </p>
                    </div>

                    <div className="mb-10">
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#7B580D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Cookies and Tracking Technologies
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
                            We utilize essential cookies to maintain secure sessions during your consultations. Functional cookies help us
                            remember your preferences for legal document viewing, such as preferred language or font sizes for
                            accessibility.
                        </p>
                    </div>

                    <div className="mb-10">
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#7B580D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Marketing Communications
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
                            You may opt-in to receive our "Travel Compliance Quarterly" newsletter. We do not engage in high-frequency
                            marketing, prioritizing high-value information over promotional volume.
                        </p>
                    </div>

                    <div className="mb-10">
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#7B580D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Data Retention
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
                            We retain your data for the duration of your active travel cycle plus an additional period of seven years to
                            comply with statutory legal audit requirements across international jurisdictions.
                        </p>
                    </div>
                    <div className="mb-10">
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#7B580D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Your Privacy Rights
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
                            Under global data protection standards (including GDPR and CCPA), you have the right to access, rectify, or
                            request the erasure of your personal records held by Klar Travels.
                        </p>
                    </div>
                    <div className="mb-10">
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#7B580D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Third-Party Websites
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
                            Our library may link to official government portals. Klar Travels is not responsible for the privacy practices of
                            external jurisdictional websites.
                        </p>
                    </div>
                    <div className="mb-10">
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#7B580D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Children's Privacy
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
                            Our services are intended for adult travelers. Data for minors is collected only with the explicit consent of a
                            legal guardian as part of a family visa application.
                        </p>
                    </div>
                    <div className="mb-10">
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#7B580D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            International Data Transfers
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
                            As a global service, your information may be processed in countries where legal standards vary. We ensure
                            appropriate safeguards are in place for all cross-border transfers.
                        </p>
                    </div>
                    <div className="mb-10">
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#7B580D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Changes to This Privacy Policy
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
                            We may update this policy to reflect shifts in international travel law. Significant changes will be
                            communicated via the email address on your file.
                        </p>
                    </div>

                    {/* Decorative Divider */}
                    <div className="border-t border-[#D4AF37]/30 my-12"></div>

                    {/* Contact Section */}
                    <div className="py-8 px-6 rounded-lg max-w-2xl mx-auto" style={{ backgroundColor: '#F5F5F5' }}>
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4 text-center"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#1A1F4D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Contact Us
                        </h2>

                        <p
                            className="text-[#45556C] mb-6 text-center"
                            style={{
                                fontFamily: "'Outfit', sans-serif",
                                fontWeight: 400,
                                fontSize: '18px',
                                lineHeight: '32.4px',
                                letterSpacing: '0px'
                            }}
                        >
                            For privacy-related inquiries or data requests.
                        </p>

                        <div className="space-y-3 flex flex-col items-center">
                            <div className="flex items-center gap-3">
                                <span className="text-[#D4AF37] font-bold">•</span>
                                <a
                                    href="mailto:privacy@klartravels.com"
                                    className="text-[#45556C] hover:text-[#D4AF37] transition-colors duration-300"
                                    style={{
                                        fontFamily: "'Outfit', sans-serif",
                                        fontWeight: 400,
                                        fontSize: '16px',
                                        lineHeight: '24px'
                                    }}
                                >
                                    privacy@klartravels.com
                                </a>
                            </div>

                            <div className="flex items-center gap-3">
                                <span className="text-[#D4AF37] font-bold">•</span>
                                <a
                                    href="tel:+442079460123"
                                    className="text-[#45556C] hover:text-[#D4AF37] transition-colors duration-300"
                                    style={{
                                        fontFamily: "'Outfit', sans-serif",
                                        fontWeight: 400,
                                        fontSize: '16px',
                                        lineHeight: '24px'
                                    }}
                                >
                                    +44 (0) 20 7946 0123
                                </a>
                            </div>

                            <div className="flex items-center gap-3">
                                <span className="text-[#D4AF37] font-bold">•</span>
                                <span
                                    className="text-[#45556C]"
                                    style={{
                                        fontFamily: "'Outfit', sans-serif",
                                        fontWeight: 400,
                                        fontSize: '16px',
                                        lineHeight: '24px'
                                    }}
                                >
                                    Mayfair, London, UK
                                </span>
                            </div>

                            <div className="flex items-center gap-3">
                                <span className="text-[#D4AF37] font-bold">•</span>
                                <span
                                    className="text-[#45556C]"
                                    style={{
                                        fontFamily: "'Outfit', sans-serif",
                                        fontWeight: 400,
                                        fontSize: '16px',
                                        lineHeight: '24px'
                                    }}
                                >
                                    GDPR Compliant
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Footer */}
                <Footer2 />
            </div>
        </>
    );
};

export default PrivacyPolicy;