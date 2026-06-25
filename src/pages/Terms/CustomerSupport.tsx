import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import KlarLogo from '../../../public/logo/klarLogo.png'; 
import Footer2 from '../../components/Footer/Footer2';


const CustomerSupport: React.FC = () => {
    const navigate = useNavigate();
    
    useEffect(() => {
        document.title = 'Customer Support | Klar Travels';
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
                                    fontSize: '45px',
                                    lineHeight: '60px',
                                    letterSpacing: '-1px',
                                    color: '#1A1F4D'
                                }}
                            >
                                Customer Support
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
                                We're Here to Help. Our dedicated team of legal and travel specialists is available to ensure your journey is seamless and compliant.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Content Section */}
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-0 pb-12 md:pt-2 md:pb-16">

                    {/* Divider */}
                    <div className="border-t border-[#EAE4DA]/60 my-6"></div>

                    {/* First Row - 3 Items */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                        {/* Booking Assistance */}
                        <div
                            className="p-6 rounded-lg bg-white"
                            style={{
                                border: '1px solid #EAE4DA'
                            }}
                        >
                            <h3
                                className="text-xl font-bold mb-2"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    color: '#1A1F4D',
                                    letterSpacing: '-0.5px'
                                }}
                            >
                                Booking Assistance
                            </h3>
                            <p
                                className="text-[#45556C]"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '16px',
                                    lineHeight: '24px',
                                    letterSpacing: '0px'
                                }}
                            >
                                Help with existing reservations and new travel itineraries.
                            </p>
                        </div>

                        {/* Visa Support */}
                        <div
                            className="p-6 rounded-lg bg-white"
                            style={{
                                border: '1px solid #EAE4DA'
                            }}
                        >
                            <h3
                                className="text-xl font-bold mb-2"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    color: '#1A1F4D',
                                    letterSpacing: '-0.5px'
                                }}
                            >
                                Visa Support
                            </h3>
                            <p
                                className="text-[#45556C]"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '16px',
                                    lineHeight: '24px',
                                    letterSpacing: '0px'
                                }}
                            >
                                Guidance on visa applications, legal requirements, and status.
                            </p>
                        </div>

                        {/* Payments & Refunds */}
                        <div
                            className="p-6 rounded-lg bg-white"
                            style={{
                                border: '1px solid #EAE4DA'
                            }}
                        >
                            <h3
                                className="text-xl font-bold mb-2"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    color: '#1A1F4D',
                                    letterSpacing: '-0.5px'
                                }}
                            >
                                Payments & Refunds
                            </h3>
                            <p
                                className="text-[#45556C]"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '16px',
                                    lineHeight: '24px',
                                    letterSpacing: '0px'
                                }}
                            >
                                Billing inquiries, invoice requests, and refund processing.
                            </p>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-[#EAE4DA]/60 my-6"></div>

                    {/* Second Row - 3 Items */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                        {/* Booking Changes */}
                        <div
                            className="p-6 rounded-lg bg-white"
                            style={{
                                border: '1px solid #EAE4DA'
                            }}
                        >
                            <h3
                                className="text-xl font-bold mb-2"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    color: '#1A1F4D',
                                    letterSpacing: '-0.5px'
                                }}
                            >
                                Booking Changes
                            </h3>
                            <p
                                className="text-[#45556C]"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '16px',
                                    lineHeight: '24px',
                                    letterSpacing: '0px'
                                }}
                            >
                                Modify your dates, destinations, or traveler details securely.
                            </p>
                        </div>

                        {/* Travel Documents */}
                        <div
                            className="p-6 rounded-lg bg-white"
                            style={{
                                border: '1px solid #EAE4DA'
                            }}
                        >
                            <h3
                                className="text-xl font-bold mb-2"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    color: '#1A1F4D',
                                    letterSpacing: '-0.5px'
                                }}
                            >
                                Travel Documents
                            </h3>
                            <p
                                className="text-[#45556C]"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '16px',
                                    lineHeight: '24px',
                                    letterSpacing: '0px'
                                }}
                            >
                                Access your legal dossiers, tickets, and insurance certificates.
                            </p>
                        </div>

                        {/* Emergency Travel Support */}
                        <div
                            className="p-6 rounded-lg bg-white"
                            style={{
                                border: '1px solid #EAE4DA'
                            }}
                        >
                            <h3
                                className="text-xl font-bold mb-2"
                                style={{
                                    fontFamily: "'Playfair Display', serif",
                                    color: '#1A1F4D',
                                    letterSpacing: '-0.5px'
                                }}
                            >
                                Emergency Travel Support
                            </h3>
                            <p
                                className="text-[#45556C]"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '16px',
                                    lineHeight: '24px',
                                    letterSpacing: '0px'
                                }}
                            >
                                Immediate legal and logistical aid while you are in transit.
                            </p>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-[#EAE4DA]/60 my-6"></div>

                    {/* Get in Touch Section */}
                    <div className="mb-12">
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-6 text-center"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#1A1F4D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Get in Touch
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {/* Email Support */}
                            <div>
                                <h3
                                    className="text-lg font-bold mb-2"
                                    style={{
                                        fontFamily: "'Playfair Display', serif",
                                        color: '#B68D40',
                                        letterSpacing: '-0.5px'
                                    }}
                                >
                                    EMAIL SUPPORT
                                </h3>
                                <a
                                    href="mailto:support@klartravels.com"
                                    className="text-[#1A1F4D] font-semibold hover:text-[#B68D40] transition-colors duration-300 block mb-1"
                                    style={{
                                        fontFamily: "'Outfit', sans-serif",
                                        fontWeight: 600,
                                        fontSize: '16px'
                                    }}
                                >
                                    support@klartravels.com
                                </a>
                                <p
                                    className="text-[#45556C] text-sm"
                                    style={{
                                        fontFamily: "'Outfit', sans-serif",
                                        fontWeight: 400,
                                        fontSize: '14px',
                                        lineHeight: '20px'
                                    }}
                                >
                                    Response time: &lt; 4 hours
                                </p>
                            </div>

                            {/* Phone Support */}
                            <div>
                                <h3
                                    className="text-lg font-bold mb-2"
                                    style={{
                                        fontFamily: "'Playfair Display', serif",
                                        color: '#B68D40',
                                        letterSpacing: '-0.5px'
                                    }}
                                >
                                    PHONE SUPPORT
                                </h3>
                                <a
                                    href="tel:+919876543210"
                                    className="text-[#1A1F4D] font-semibold hover:text-[#B68D40] transition-colors duration-300 block mb-1"
                                    style={{
                                        fontFamily: "'Outfit', sans-serif",
                                        fontWeight: 600,
                                        fontSize: '16px'
                                    }}
                                >
                                    +91 98765 43210
                                </a>
                                <p
                                    className="text-[#45556C] text-sm"
                                    style={{
                                        fontFamily: "'Outfit', sans-serif",
                                        fontWeight: 400,
                                        fontSize: '14px',
                                        lineHeight: '20px'
                                    }}
                                >
                                    Mon - Sat: 9 AM - 8 PM IST
                                </p>
                            </div>

                            {/* WhatsApp Support */}
                            <div>
                                <h3
                                    className="text-lg font-bold mb-2"
                                    style={{
                                        fontFamily: "'Playfair Display', serif",
                                        color: '#B68D40',
                                        letterSpacing: '-0.5px'
                                    }}
                                >
                                    WHATSAPP SUPPORT
                                </h3>
                                <a
                                    href="https://wa.me/919876500000?text=HELP"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[#1A1F4D] font-semibold hover:text-[#B68D40] transition-colors duration-300 block mb-1"
                                    style={{
                                        fontFamily: "'Outfit', sans-serif",
                                        fontWeight: 600,
                                        fontSize: '16px'
                                    }}
                                >
                                    Text "HELP" to +91 98765 00000
                                </a>
                                <p
                                    className="text-[#45556C] text-sm"
                                    style={{
                                        fontFamily: "'Outfit', sans-serif",
                                        fontWeight: 400,
                                        fontSize: '14px',
                                        lineHeight: '20px'
                                    }}
                                >
                                    Average wait: 15 minutes
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-[#EAE4DA]/60 my-6"></div>

                    {/* Frequently Asked Questions */}
                    <div className="mb-12">
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#1A1F4D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Frequently Asked Questions
                        </h2>

                        <div className="space-y-3">
                            {/* FAQ 1 */}
                            <div className="border border-[#EAE4DA] rounded-lg overflow-hidden">
                                <button
                                    className="w-full text-left p-4 flex items-start justify-between gap-3 hover:bg-[#FFF8ED] transition-colors duration-300"
                                    onClick={() => {
                                        const answer = document.getElementById('faq1-answer');
                                        if (answer) {
                                            answer.classList.toggle('hidden');
                                        }
                                    }}
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="text-[#D4AF37] font-bold mt-1">•</span>
                                        <span
                                            className="text-[#45556C] font-semibold"
                                            style={{
                                                fontFamily: "'Outfit', sans-serif",
                                                fontWeight: 600,
                                                fontSize: '18px',
                                                lineHeight: '32.4px'
                                            }}
                                        >
                                            How do I track my visa application status?
                                        </span>
                                    </div>
                                    <span className="text-[#D4AF37] font-bold text-xl">▼</span>
                                </button>
                                <div id="faq1-answer" className="hidden p-4 pt-0 bg-[#FFF8ED]">
                                    <p
                                        className="text-[#45556C]"
                                        style={{
                                            fontFamily: "'Outfit', sans-serif",
                                            fontWeight: 400,
                                            fontSize: '16px',
                                            lineHeight: '28px'
                                        }}
                                    >
                                        You can track your visa application status by logging into your Klar Travels account and navigating to the "My Visas" section. You will also receive email updates at each stage of the process. For real-time updates, you can contact our visa support team at visa@klartravels.com.
                                    </p>
                                </div>
                            </div>

                            {/* FAQ 2 */}
                            <div className="border border-[#EAE4DA] rounded-lg overflow-hidden">
                                <button
                                    className="w-full text-left p-4 flex items-start justify-between gap-3 hover:bg-[#FFF8ED] transition-colors duration-300"
                                    onClick={() => {
                                        const answer = document.getElementById('faq2-answer');
                                        if (answer) {
                                            answer.classList.toggle('hidden');
                                        }
                                    }}
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="text-[#D4AF37] font-bold mt-1">•</span>
                                        <span
                                            className="text-[#45556C] font-semibold"
                                            style={{
                                                fontFamily: "'Outfit', sans-serif",
                                                fontWeight: 600,
                                                fontSize: '18px',
                                                lineHeight: '32.4px'
                                            }}
                                        >
                                            What is your refund policy for cancellations?
                                        </span>
                                    </div>
                                    <span className="text-[#D4AF37] font-bold text-xl">▼</span>
                                </button>
                                <div id="faq2-answer" className="hidden p-4 pt-0 bg-[#FFF8ED]">
                                    <p
                                        className="text-[#45556C]"
                                        style={{
                                            fontFamily: "'Outfit', sans-serif",
                                            fontWeight: 400,
                                            fontSize: '16px',
                                            lineHeight: '28px'
                                        }}
                                    >
                                        Our refund policy varies depending on the type of service and timing of cancellation. For visa services, cancellations made within 24 hours of booking receive a 90% refund. For travel packages, refund eligibility depends on the proximity to the travel date. Please refer to our Terms & Conditions for detailed information or contact our support team for assistance.
                                    </p>
                                </div>
                            </div>

                            {/* FAQ 3 */}
                            <div className="border border-[#EAE4DA] rounded-lg overflow-hidden">
                                <button
                                    className="w-full text-left p-4 flex items-start justify-between gap-3 hover:bg-[#FFF8ED] transition-colors duration-300"
                                    onClick={() => {
                                        const answer = document.getElementById('faq3-answer');
                                        if (answer) {
                                            answer.classList.toggle('hidden');
                                        }
                                    }}
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="text-[#D4AF37] font-bold mt-1">•</span>
                                        <span
                                            className="text-[#45556C] font-semibold"
                                            style={{
                                                fontFamily: "'Outfit', sans-serif",
                                                fontWeight: 600,
                                                fontSize: '18px',
                                                lineHeight: '32.4px'
                                            }}
                                        >
                                            Can Klar Travels assist with last-minute legal documents?
                                        </span>
                                    </div>
                                    <span className="text-[#D4AF37] font-bold text-xl">▼</span>
                                </button>
                                <div id="faq3-answer" className="hidden p-4 pt-0 bg-[#FFF8ED]">
                                    <p
                                        className="text-[#45556C]"
                                        style={{
                                            fontFamily: "'Outfit', sans-serif",
                                            fontWeight: 400,
                                            fontSize: '16px',
                                            lineHeight: '28px'
                                        }}
                                    >
                                        Yes, Klar Travels offers expedited services for last-minute legal documentation. Our emergency team is available 24/7 to assist with urgent visa applications, travel permits, and legal compliance documents. Please contact our priority support line at +91 99999 99999 for immediate assistance.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-[#EAE4DA]/60 my-6"></div>

                    {/* Submit a Request Form */}
                    <div className="mb-12">
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#1A1F4D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Submit a Request
                        </h2>
                        <p
                            className="text-[#45556C] mb-6"
                            style={{
                                fontFamily: "'Outfit', sans-serif",
                                fontWeight: 400,
                                fontSize: '18px',
                                lineHeight: '32.4px'
                            }}
                        >
                            Fill out the form below and one of our experts will contact you shortly.
                        </p>

                        {/* Form Container */}
                        <div
                            className="p-6 md:p-8 rounded-lg"
                            style={{
                                backgroundColor: '#FFF8ED',
                                border: '1px solid #EAE4DA'
                            }}
                        >
                            <div className="space-y-4">
                                <div>
                                    <label
                                        className="block text-[#1A1F4D] font-semibold mb-2"
                                        style={{
                                            fontFamily: "'Outfit', sans-serif",
                                            fontWeight: 600,
                                            fontSize: '14px'
                                        }}
                                    >
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="John Doe"
                                        className="w-full px-4 py-2 rounded-lg border border-[#EAE4DA] focus:outline-none focus:border-[#B68D40] transition-colors bg-white"
                                        style={{
                                            fontFamily: "'Outfit', sans-serif",
                                            fontSize: '16px'
                                        }}
                                    />
                                </div>

                                <div>
                                    <label
                                        className="block text-[#1A1F4D] font-semibold mb-2"
                                        style={{
                                            fontFamily: "'Outfit', sans-serif",
                                            fontWeight: 600,
                                            fontSize: '14px'
                                        }}
                                    >
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        placeholder="john@company.com"
                                        className="w-full px-4 py-2 rounded-lg border border-[#EAE4DA] focus:outline-none focus:border-[#B68D40] transition-colors bg-white"
                                        style={{
                                            fontFamily: "'Outfit', sans-serif",
                                            fontSize: '16px'
                                        }}
                                    />
                                </div>

                                <div>
                                    <label
                                        className="block text-[#1A1F4D] font-semibold mb-2"
                                        style={{
                                            fontFamily: "'Outfit', sans-serif",
                                            fontWeight: 600,
                                            fontSize: '14px'
                                        }}
                                    >
                                        Phone Number
                                    </label>
                                    <input
                                        type="tel"
                                        placeholder="+91 XXXXX XXXXXX"
                                        className="w-full px-4 py-2 rounded-lg border border-[#EAE4DA] focus:outline-none focus:border-[#B68D40] transition-colors bg-white"
                                        style={{
                                            fontFamily: "'Outfit', sans-serif",
                                            fontSize: '16px'
                                        }}
                                    />
                                </div>

                                <div>
                                    <label
                                        className="block text-[#1A1F4D] font-semibold mb-2"
                                        style={{
                                            fontFamily: "'Outfit', sans-serif",
                                            fontWeight: 600,
                                            fontSize: '14px'
                                        }}
                                    >
                                        Booking Reference (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="KL-8829-01"
                                        className="w-full px-4 py-2 rounded-lg border border-[#EAE4DA] focus:outline-none focus:border-[#B68D40] transition-colors bg-white"
                                        style={{
                                            fontFamily: "'Outfit', sans-serif",
                                            fontSize: '16px'
                                        }}
                                    />
                                </div>

                                <div>
                                    <label
                                        className="block text-[#1A1F4D] font-semibold mb-2"
                                        style={{
                                            fontFamily: "'Outfit', sans-serif",
                                            fontWeight: 600,
                                            fontSize: '14px'
                                        }}
                                    >
                                        Support Category
                                    </label>
                                    <select
                                        className="w-full px-4 py-2 rounded-lg border border-[#EAE4DA] focus:outline-none focus:border-[#B68D40] transition-colors bg-white"
                                        style={{
                                            fontFamily: "'Outfit', sans-serif",
                                            fontSize: '16px'
                                        }}
                                    >
                                        <option>Booking</option>
                                        <option>Visa</option>
                                        <option>Payments</option>
                                        <option>Travel Documents</option>
                                        <option>Emergency</option>
                                    </select>
                                </div>

                                <div>
                                    <label
                                        className="block text-[#1A1F4D] font-semibold mb-2"
                                        style={{
                                            fontFamily: "'Outfit', sans-serif",
                                            fontWeight: 600,
                                            fontSize: '14px'
                                        }}
                                    >
                                        Message
                                    </label>
                                    <textarea
                                        rows={4}
                                        placeholder="How can we assist you today?"
                                        className="w-full px-4 py-2 rounded-lg border border-[#EAE4DA] focus:outline-none focus:border-[#B68D40] transition-colors resize-none bg-white"
                                        style={{
                                            fontFamily: "'Outfit', sans-serif",
                                            fontSize: '16px'
                                        }}
                                    ></textarea>
                                </div>

                                <div className="flex justify-center">
                                    <button
                                        className="px-6 py-3 rounded-md transition-colors duration-300 w-full md:w-auto"
                                        style={{
                                            backgroundColor: '#D4AF37',
                                            color: '#1A1F4D',
                                            fontFamily: "'Outfit', sans-serif",
                                            fontWeight: 600,
                                            fontSize: '16px',
                                            border: 'none',
                                            cursor: 'pointer'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.backgroundColor = '#B8942F';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.backgroundColor = '#D4AF37';
                                        }}
                                    >
                                        SEND REQUEST
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-[#EAE4DA]/60 my-6"></div>

                    {/* Urgent Travel Support */}
                    <div>
                        <h2
                            className="text-2xl md:text-3xl font-bold mb-4"
                            style={{
                                fontFamily: "'Playfair Display', serif",
                                color: '#1A1F4D',
                                letterSpacing: '-0.5px'
                            }}
                        >
                            Urgent Travel Support
                        </h2>
                        <p
                            className="text-[#45556C] mb-4"
                            style={{
                                fontFamily: "'Outfit', sans-serif",
                                fontWeight: 400,
                                fontSize: '18px',
                                lineHeight: '32.4px'
                            }}
                        >
                            If you are currently traveling and require immediate legal or logistical assistance, please use our 24/7 priority line.
                        </p>
                        <div
                            className="p-6 rounded-lg"
                            style={{
                                backgroundColor: '#FFF8ED',
                                borderLeft: '4px solid #B68D40'
                            }}
                        >
                            <span
                                className="text-[#45556C] font-semibold"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 400,
                                    fontSize: '16px'
                                }}
                            >
                                CALL PRIORITY RESPONSE:
                            </span>
                            <a
                                href="tel:+919999999999"
                                className="text-[#1A1F4D] font-bold hover:text-[#B68D40] transition-colors duration-300 ml-2"
                                style={{
                                    fontFamily: "'Outfit', sans-serif",
                                    fontWeight: 700,
                                    fontSize: '18px'
                                }}
                            >
                                +91 99999 99999
                            </a>
                        </div>
                    </div>
                </div>
                
                {/* Footer */}
                <Footer2 />
            </div>
        </>
    );
};

export default CustomerSupport;