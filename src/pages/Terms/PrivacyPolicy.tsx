import Footer2 from '@/components/Footer/Footer2';
import Footer from '@/components/layout/Footer';
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const PrivacyPolicy: React.FC = () => {
  const navigate = useNavigate();
  useEffect(() => {
    document.title = 'KLAR B2B - Privacy Policy';
  }, []);

  const headerStyle: React.CSSProperties = {
    color: '#000',
    fontFamily: 'Outfit, sans-serif',
    fontSize: '21.333px',
    fontStyle: 'normal',
    fontWeight: 700,
    lineHeight: 'normal',
    letterSpacing: '-0.237px',
    marginBottom: '16px',
    marginTop: '24px',
  };

  const bodyStyle: React.CSSProperties = {
    color: '#000',
    fontFamily: 'Outfit, sans-serif',
    fontSize: '16px',
    fontStyle: 'normal',
    fontWeight: 400,
    lineHeight: '1.6',
    letterSpacing: '-0.2px',
    marginBottom: '12px',
  };

  const containerStyle: React.CSSProperties = {
    maxWidth: '1044.544px',
    margin: '0 auto',
    padding: '40px 20px',
    backgroundColor: '#fff',
  };

  return (
    <div className="bg-white min-h-screen">
      <div style={containerStyle}>
        <div className="flex justify-center mb-12 cursor-pointer" onClick={() => navigate('/')}>
          <img
            src="/images/logo.png"
            alt="Klar Travels"
            style={{ height: '60px', objectFit: 'contain' }}
          />
        </div>

        <h1 style={{ ...headerStyle, fontSize: '28px' }}>1. PRIVACY POLICY :</h1>

        <div style={bodyStyle} className="mt-6">
          <p>
            <strong>Company Name:</strong> Klar Travels
          </p>
          <p>
            <strong>Location:</strong> Hyderabad, Telangana, India
          </p>
          <p className="mt-4">
            Klar Travels ("we", "our", "us") operates an online travel platform providing services
            such as flight bookings, hotel reservations, holiday packages, visa assistance, and
            related travel services.
          </p>
          <p>
            This Privacy Policy explains how we collect, use, disclose, and safeguard your
            information when you use our website or mobile application ("Platform").
          </p>
          <p>By using our Platform, you agree to the practices described in this Privacy Policy.</p>
        </div>

        <h2 style={headerStyle}>1. INFORMATION WE COLLECT</h2>
        <div style={bodyStyle}>
          <p className="font-semibold">Personal Information</p>
          <p>We may collect the following personal information:</p>
          <ul className="list-disc pl-6 space-y-1 mb-4">
            <li>Full name</li>
            <li>Email address</li>
            <li>Phone number</li>
            <li>Billing address</li>
            <li>Passport details (for visa bookings)</li>
            <li>Date of birth</li>
            <li>Gender (if required for travel bookings)</li>
            <li>Travel preferences</li>
          </ul>

          <p className="font-semibold">Payment Information</p>
          <p className="mb-4">
            Payments are processed through secure third-party payment gateways. Klar Travels does
            not store your full card details.
          </p>

          <p className="font-semibold">Technical Information</p>
          <p>We may automatically collect:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>IP address</li>
            <li>Browser type</li>
            <li>Device information</li>
            <li>Location data</li>
            <li>Pages visited</li>
            <li>Session duration</li>
            <li>Cookies and tracking data</li>
          </ul>
        </div>

        <h2 style={headerStyle}>2. HOW WE USE YOUR INFORMATION</h2>
        <div style={bodyStyle}>
          <p>We use your information to:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Process travel bookings</li>
            <li>Provide customer support</li>
            <li>Send booking confirmations</li>
            <li>Process payments and refunds</li>
            <li>Provide visa assistance services</li>
            <li>Improve platform functionality</li>
            <li>Personalize user experience</li>
            <li>Send important notifications</li>
            <li>Prevent fraud or unauthorized transactions</li>
            <li>Comply with legal obligations</li>
          </ul>
        </div>

        <h2 style={headerStyle}>3. SHARING OF INFORMATION</h2>
        <div style={bodyStyle}>
          <p>We may share your information with:</p>
          <p className="font-semibold mt-4">Travel Service Providers</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Airlines</li>
            <li>Hotels</li>
            <li>Tour operators</li>
            <li>Visa processing agencies</li>
            <li>Transport providers</li>
          </ul>
          <p className="font-semibold mt-4">Payment Processors</p>
          <p>Secure payment gateway partners for processing transactions.</p>
          <p className="font-semibold mt-4">Legal Authorities</p>
          <p>If required under applicable law or to protect rights and safety.</p>
          <p className="mt-4">We do NOT sell your personal information to third parties.</p>
        </div>

        <h2 style={headerStyle}>4. DATA SECURITY</h2>
        <div style={bodyStyle}>
          <p>We implement reasonable security practices including:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>SSL encryption</li>
            <li>Secure servers</li>
            <li>Restricted access to personal data</li>
            <li>Secure payment gateway integration</li>
          </ul>
          <p>However, no digital platform can guarantee 100% security.</p>
        </div>

        <h2 style={headerStyle}>5. COOKIES POLICY</h2>
        <div style={bodyStyle}>
          <p>We use cookies to:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Improve website functionality</li>
            <li>Understand user behavior</li>
            <li>Enhance browsing experience</li>
            <li>Remember user preferences</li>
          </ul>
          <p>Users can disable cookies via browser settings.</p>
        </div>

        <h2 style={headerStyle}>6. DATA RETENTION</h2>
        <div style={bodyStyle}>
          <p>We retain personal information only as long as necessary for:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Booking services</li>
            <li>Legal compliance</li>
            <li>Dispute resolution</li>
            <li>Fraud prevention</li>
          </ul>
          <p>Users may request deletion of personal data.</p>
        </div>

        <h2 style={headerStyle}>7. USER RIGHTS</h2>
        <div style={bodyStyle}>
          <p>You may request:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Access to your data</li>
            <li>Correction of inaccurate data</li>
            <li>Deletion of personal information</li>
            <li>Withdrawal of consent (subject to service limitations)</li>
          </ul>
          <p>Requests can be sent to our support email.</p>
        </div>

        <h2 style={headerStyle}>8. THIRD PARTY LINKS</h2>
        <div style={bodyStyle}>
          <p>
            Our platform may contain links to third-party websites. We are not responsible for their
            privacy practices. Users should review their policies separately.
          </p>
        </div>

        <h2 style={headerStyle}>9. CHILDREN'S PRIVACY</h2>
        <div style={bodyStyle}>
          <p>
            Our services are not intended for individuals under 18 years of age. We do not knowingly
            collect data from minors.
          </p>
        </div>

        <h2 style={headerStyle}>10. POLICY UPDATES</h2>
        <div style={bodyStyle}>
          <p>
            We may update this Privacy Policy periodically. Changes will be reflected with updated
            effective date.
          </p>
        </div>

        <h2 style={headerStyle}>11. CONTACT INFORMATION</h2>
        <div style={bodyStyle}>
          <p>Klar Travels</p>
          <p>Hyderabad, Telangana, India</p>
          <p>Email: info.klarworld@gmail.com</p>
          <p>Phone: +91-8099359377</p>
        </div>
      </div>
      <Footer/>
    </div>
  );
};

export default PrivacyPolicy;
