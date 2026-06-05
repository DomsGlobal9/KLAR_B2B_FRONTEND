import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import KlarLogo from '../../../public/logo/klarLogo.png'; // Update with your actual logo path
import Footer2 from '@/components/layout/Footer2';

const TermsAndConditions: React.FC = () => {
    const navigate = useNavigate();
    
    useEffect(() => {
        document.title = 'Terms & Conditions | Klar Travels';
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
                        
                        <div className="text-center">
                            <h1
                                className="mb-4"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 700,
                                    fontSize: '35px',
                                    lineHeight: '60px',
                                    letterSpacing: '-1px',
                                    color: '#1A1F4D'
                                }}
                            >
                                Terms & Conditions
                            </h1>
                            <p
                                className="mb-6"
                                style={{
                                    fontFamily: "'Inter', sans-serif",
                                    fontSize: '14px',
                                    fontWeight: 400,
                                    color: '#45556C'
                                }}
                            >
                                LAST UPDATED: JUNE 14, 2026
                            </p>
                            <p
                                className="text-[#45556C]"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                These Terms & Conditions govern your use of the services provided by Klar Travels. By engaging with our platform or purchasing our travel services, you agree to be bound by the legal framework established herein to ensure a secure and transparent travel experience.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="relative overflow-hidden">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
                        <div className="text-center">
                            <h1
                                className="mb-4"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 700,
                                    fontSize: '35px',
                                    lineHeight: '60px',
                                    letterSpacing: '-1px',
                                    color: '#1A1F4D'
                                }}
                            >
                                1. Acceptance of Terms
                            </h1>
                            <p
                                className="text-[#45556C] text-left"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                By accessing and using Klar Travels, you acknowledge that you have read, understood, and agreed to be legally
                                bound by these Terms and Conditions and our Privacy Policy. If you do not agree with any part of these terms, you
                                must discontinue the use of our services immediately.
                            </p>

                            <p
                                className="text-[#45556C] text-left"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                Usage of our website, mobile application, or any service provided by Klar Travels constitutes a binding legal
                                agreement between you and Klar Travels, a registered entity providing travel legal and logistical services.
                            </p>
                        </div>
                    </div>
                </div>
                <div className="relative overflow-hidden">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
                        <div className="text-center">
                            <h1
                                className="mb-4"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 700,
                                    fontSize: '35px',
                                    lineHeight: '60px',
                                    letterSpacing: '-1px',
                                    color: '#1A1F4D'
                                }}
                            >
                                2. Services Offered
                            </h1>
                            <p
                                className="text-[#45556C] text-left"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                Klar Travels provides bespoke travel planning, visa compliance documentation, legal travel library access, and
                                professional consultation services for international travelers. Our platform acts as a bridge between travel
                                requirements and legal compliance, ensuring that your itinerary meets all jurisdictional standards.
                            </p><br />
                            <p
                                className="text-[#45556C] text-left"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                Visa application assistance and compliance reviews.
                            </p><br />
                            <p
                                className="text-[#45556C] text-left"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                Customized high-end travel itineraries.
                            </p><br />
                            <p
                                className="text-[#45556C] text-left"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                Legal documentation verification for international crossings.
                            </p>
                        </div>
                    </div>
                </div>
                <div className="relative overflow-hidden">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
                        <div className="text-center">
                            <h1
                                className="mb-4"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 700,
                                    fontSize: '35px',
                                    lineHeight: '60px',
                                    letterSpacing: '-1px',
                                    color: '#1A1F4D'
                                }}
                            >
                                3. Booking Policy
                            </h1>
                            <p
                                className="text-[#45556C] text-center"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                All bookings must be made through our official portal or via a verified Klar Travels consultant. A booking is
                                considered confirmed only upon receipt of a confirmation email and the successful processing of the required
                                initial deposit.
                            </p>

                            <p
                                className="text-[#45556C] text-center"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                It is the user's responsibility to provide accurate personal data during the booking process. Any discrepancies
                                found in provided documentation that lead to travel disruptions are the sole responsibility of the user.
                            </p>
                        </div>
                    </div>
                </div>
                <div className="relative overflow-hidden">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
                        <div>
                            <h1
                                className="mb-4 text-center"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 700,
                                    fontSize: '35px',
                                    lineHeight: '60px',
                                    letterSpacing: '-1px',
                                    color: '#1A1F4D'
                                }}
                            >
                                4. Payments
                            </h1>

                            <p
                                className="text-[#45556C] mb-4 text-left"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                Pricing for services is clearly outlined at the time of booking. We accept major credit cards, bank transfers, and secure digital payment gateways. All transactions are processed in USD unless otherwise specified.
                            </p>

                            <p
                                className="text-left p-4 rounded-lg mb-4"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle',
                                    backgroundColor: '#FFF8ED',
                                    color: '#7B580D',
                                    borderLeft: '4px solid #8B4513'
                                }}
                            >
                                Important Notice: Klar Travels acts as an intermediary between you and various service providers (airlines, hotels, local councils). While we facilitate payments, each individual provider may have separate financial policies which you are also subject to upon booking.
                            </p>

                            <p
                                className="text-[#45556C] text-left"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                Failure to complete scheduled payments within the specified timeframe may result in the automatic cancellation of your booking without a refund of the initial deposit.
                            </p>
                        </div>
                    </div>
                </div>
                <div className="relative overflow-hidden">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
                        <div className="text-center">
                            <h1
                                className="mb-4"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 700,
                                    fontSize: '35px',
                                    lineHeight: '60px',
                                    letterSpacing: '-1px',
                                    color: '#1A1F4D'
                                }}
                            >
                                5. Travel Documents
                            </h1>
                            <p
                                className="text-[#45556C] text-left"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                Travelers must possess a valid passport with at least six months of validity remaining from the date of return.
                                While Klar Travels provides compliance advice, the ultimate responsibility for obtaining and maintaining valid
                                visas, health certificates, and entry permits lies with the traveler.
                            </p>
                        </div>
                    </div>
                </div>
                <div className="relative overflow-hidden">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
                        <div>
                            <h1
                                className="mb-4 text-center"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 700,
                                    fontSize: '35px',
                                    lineHeight: '60px',
                                    letterSpacing: '-1px',
                                    color: '#1A1F4D'
                                }}
                            >
                                6. Cancellation & Refunds
                            </h1>

                            <p
                                className="text-[#45556C] text-left mb-6"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                Cancellation requests must be submitted in writing. Refund eligibility depends on the proximity of the cancellation
                                to the travel date:
                            </p>

                            {/* Table */}
                            <div className="overflow-x-auto">
                                <table
                                    className="w-full text-left border-collapse"
                                    style={{
                                        fontFamily: "'Outfit', sans-serif"
                                    }}
                                >
                                    <thead>
                                        <tr className="bg-[#1A1F4D]">
                                            <th
                                                className="px-6 py-4 text-[#D4AF37] font-semibold text-lg border border-[#D4AF37]/30"
                                                style={{
                                                    fontFamily: "'Outfit', sans-serif",
                                                    fontWeight: 600,
                                                    fontSize: '16px'
                                                }}
                                            >
                                                Notice Period
                                            </th>
                                            <th
                                                className="px-6 py-4 text-[#D4AF37] font-semibold text-lg border border-[#D4AF37]/30"
                                                style={{
                                                    fontFamily: "'Outfit', sans-serif",
                                                    fontWeight: 600,
                                                    fontSize: '16px'
                                                }}
                                            >
                                                Refund Percentage
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr className="bg-white">
                                            <td
                                                className="px-6 py-4 text-[#45556C] border border-[#D4AF37]/30"
                                                style={{
                                                    fontFamily: "'Outfit', sans-serif",
                                                    fontWeight: 400,
                                                    fontSize: '16px',
                                                    lineHeight: '24px'
                                                }}
                                            >
                                                Over 60 days
                                            </td>
                                            <td
                                                className="px-6 py-4 text-[#45556C] border border-[#D4AF37]/30"
                                                style={{
                                                    fontFamily: "'Outfit', sans-serif",
                                                    fontWeight: 400,
                                                    fontSize: '16px',
                                                    lineHeight: '24px'
                                                }}
                                            >
                                                90% of total cost
                                            </td>
                                        </tr>
                                        <tr className="bg-gray-50">
                                            <td
                                                className="px-6 py-4 text-[#45556C] border border-[#D4AF37]/30"
                                                style={{
                                                    fontFamily: "'Outfit', sans-serif",
                                                    fontWeight: 400,
                                                    fontSize: '16px',
                                                    lineHeight: '24px'
                                                }}
                                            >
                                                30 to 60 days
                                            </td>
                                            <td
                                                className="px-6 py-4 text-[#45556C] border border-[#D4AF37]/30"
                                                style={{
                                                    fontFamily: "'Outfit', sans-serif",
                                                    fontWeight: 400,
                                                    fontSize: '16px',
                                                    lineHeight: '24px'
                                                }}
                                            >
                                                50% of total cost
                                            </td>
                                        </tr>
                                        <tr className="bg-white">
                                            <td
                                                className="px-6 py-4 text-[#45556C] border border-[#D4AF37]/30"
                                                style={{
                                                    fontFamily: "'Outfit', sans-serif",
                                                    fontWeight: 400,
                                                    fontSize: '16px',
                                                    lineHeight: '24px'
                                                }}
                                            >
                                                Less than 30 days
                                            </td>
                                            <td
                                                className="px-6 py-4 text-[#45556C] border border-[#D4AF37]/30"
                                                style={{
                                                    fontFamily: "'Outfit', sans-serif",
                                                    fontWeight: 400,
                                                    fontSize: '16px',
                                                    lineHeight: '24px'
                                                }}
                                            >
                                                Non-refundable
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="relative overflow-hidden">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
                        <div className="text-center">
                            <h1
                                className="mb-4"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 700,
                                    fontSize: '35px',
                                    lineHeight: '60px',
                                    letterSpacing: '-1px',
                                    color: '#1A1F4D'
                                }}
                            >
                                7. Liability
                            </h1>
                            <p
                                className="text-[#45556C] text-left"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                Cancellation requests must be submitted in writing. Refund eligibility depends on the proximity of the cancellation
                                to the travel date:
                            </p>
                        </div>
                    </div>
                </div>
                <div className="relative overflow-hidden">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
                        <div className="text-center">
                            <h1
                                className="mb-4"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 700,
                                    fontSize: '35px',
                                    lineHeight: '60px',
                                    letterSpacing: '-1px',
                                    color: '#1A1F4D'
                                }}
                            >
                                8. Privacy
                            </h1>
                            <p
                                className="text-[#45556C] text-left"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '18px',
                                    lineHeight: '32.4px',
                                    letterSpacing: '0px',
                                    verticalAlign: 'middle'
                                }}
                            >
                                Your data is handled according to our Privacy Policy. We collect only what is necessary to fulfill your travel legal
                                requirements and itinerary bookings.
                            </p>
                        </div>
                    </div>
                </div>
                <div className="relative overflow-hidden">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
                        <div>
                            <h1
                                className="mb-4 text-center"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 700,
                                    fontSize: '35px',
                                    lineHeight: '60px',
                                    letterSpacing: '-1px',
                                    color: '#1A1F4D'
                                }}
                            >
                                9. Contact Information
                            </h1>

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
                                For any questions regarding these Terms or for legal inquiries related to your travel, please reach out to our legal department:
                            </p>

                            {/* Divider */}
                            <div className="border-t border-[#D4AF37]/30 my-6"></div>

                            {/* Contact Details */}
                            <div className="mt-6 text-center">
                                <h3
                                    className="mb-3"
                                    style={{
                                        fontFamily: "'Playfair Display', serif",
                                        fontWeight: 600,
                                        fontSize: '20px',
                                        lineHeight: '30px',
                                        letterSpacing: '-0.5px',
                                        color: '#1A1F4D'
                                    }}
                                >
                                    Klar Travels Legal Department
                                </h3>

                                <address
                                    className="not-italic text-[#45556C] mb-4"
                                    style={{
                                        fontFamily: "'Outfit', sans-serif",
                                        fontWeight: 400,
                                        fontSize: '16px',
                                        lineHeight: '28px',
                                        letterSpacing: '0px'
                                    }}
                                >
                                    1221 Avenue of the Americas<br />
                                    New York, NY 10020, United States
                                </address>

                                <div
                                    className="text-[#45556C] space-y-1"
                                    style={{
                                        fontFamily: "'Outfit', sans-serif",
                                        fontWeight: 400,
                                        fontSize: '16px',
                                        lineHeight: '28px',
                                        letterSpacing: '0px'
                                    }}
                                >
                                    <p>
                                        <span className="font-semibold text-[#1A1F4D]">Email:</span>{' '}
                                        <a
                                            href="mailto:legal@klartravels.com"
                                            className="text-[#D4AF37] hover:text-[#B8942F] transition-colors duration-300"
                                        >
                                            legal@klartravels.com
                                        </a>
                                    </p>
                                    <p>
                                        <span className="font-semibold text-[#1A1F4D]">Phone:</span>{' '}
                                        <a
                                            href="tel:+12125550198"
                                            className="hover:text-[#1A1F4D] transition-colors duration-300"
                                        >
                                            +1 (212) 555-0198
                                        </a>
                                    </p>
                                </div>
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

export default TermsAndConditions;