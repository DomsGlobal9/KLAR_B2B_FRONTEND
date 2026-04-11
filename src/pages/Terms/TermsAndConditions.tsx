import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const TermsAndConditions: React.FC = () => {
  const navigate = useNavigate();
  useEffect(() => {
    document.title = 'Terms & Conditions - Klar Travels';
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
    fontSize: '21.333px',
    fontStyle: 'normal',
    fontWeight: 400,
    lineHeight: '1.6',
    letterSpacing: '-0.237px',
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
        <div className="flex justify-center mb-8 cursor-pointer" onClick={() => navigate('/')}>
          <img src="/images/logo.png" alt="Klar Travels" style={{ height: '60px', objectFit: 'contain' }} />
        </div>

        <h1 style={{ ...headerStyle, fontSize: '32px', textAlign: 'center', marginBottom: '40px' }}>
          TERMS & CONDITIONS
        </h1>

        <div style={bodyStyle}>
          <p><strong>Company Name:</strong> Klar Travels</p>
          <p><strong>Regd Office:</strong> Hyderabad, Telangana, India</p>
        </div>

        <div style={bodyStyle}>
          <p>
            Welcome to Klar Travels! "we", "us", "our" By accessing or using our website or mobile application ("Platform"),
            you agree to comply with and be bound by the following Terms & Conditions.
          </p>
          <p>
            Klar Travels acts ONLY as an Online Travel Agent (OTA). We provide a platform for users to search, compare, and book travel-
            related services, including but not limited to, flights, hotels, packages, visa assistance, and other travel services.
          </p>
        </div>

        <h2 style={headerStyle}>1. ACCEPTANCE OF TERMS</h2>
        <div style={bodyStyle}>
          <p>By using the Platform, you represent that:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>You are at least 18 years old.</li>
            <li>You have the legal authority to enter into binding agreements.</li>
            <li>You will use the platform only for lawful purposes.</li>
            <li>All information provided by you is accurate and complete.</li>
          </ul>
          <p>If you do not agree to these Terms, you must not use the Platform.</p>
        </div>

        <h2 style={headerStyle}>2. SERVICES OFFERED</h2>
        <div style={bodyStyle}>
          <p>Klar Travels provides access to the following travel services:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Domestic and international flight bookings.</li>
            <li>Hotel reservations.</li>
            <li>Holiday and tour packages.</li>
            <li>Visa assistance services.</li>
            <li>Transportation services.</li>
            <li>Travel Consultation services.</li>
            <li>Travel Insurance (if applicable).</li>
          </ul>
          <p>
            Klar Travels acts as an intermediary between users and third-party service providers (airlines, hotels, tour
            operators, etc.).
          </p>
        </div>

        <h2 style={headerStyle}>3. USER ACCOUNT RESPONSIBILITIES</h2>
        <div style={bodyStyle}>
          <p>Accounts are required to use certain platform features.</p>
          <p>You agree to:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Provide true, accurate, and updated information.</li>
            <li>Maintain confidentiality of your login credentials.</li>
            <li>Accept responsibility for all activities under your account.</li>
            <li>Notify us immediately of unauthorized access.</li>
          </ul>
          <p>Klar Travels reserves the right to suspend accounts that provide false or misleading information.</p>
        </div>

        <h2 style={headerStyle}>4. BOOKING & PAYMENT TERMS</h2>
        <div style={bodyStyle}>
          <ul className="list-disc pl-6 space-y-2">
            <li>All bookings are subject to availability and confirmation by service providers.</li>
            <li>Prices displayed may change based on availability and supplier pricing updates.</li>
            <li>Full payment must be made at the time of booking unless otherwise specified.</li>
            <li>Payments are processed through secure third-party payment gateways.</li>
            <li>Klar Travels is not responsible for errors made by the user during the booking process.</li>
          </ul>
          <p>Booking confirmation will be sent via email or SMS after successful payment.</p>
        </div>

        <h2 style={headerStyle}>5. CANCELLATIONS & REFUND POLICY</h2>
        <div style={bodyStyle}>
          <p>Cancellation and refunds are subject to the respective airlines', hotels', or service providers' repayment policies.</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Cancellation charges and service fee will apply.</li>
            <li>Some bookings may be non-refundable.</li>
            <li>Service fee of Klar Travels is non-refundable on flight or room bookings.</li>
            <li>Refund processing timelines vary depending on the payment holder and supplier.</li>
            <li>Refunds will be credited to the original payment method.</li>
          </ul>
          <p>Users are advised to review cancellation policies before making reservations.</p>
        </div>

        <h2 style={headerStyle}>6. BOOKING MODIFICATIONS</h2>
        <div style={bodyStyle}>
          <p>Changes such as:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Name change/Correction.</li>
            <li>Date/Time modifications.</li>
            <li>Route modifications.</li>
          </ul>
          <p>may subject to:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Supplier rules.</li>
            <li>Service fee.</li>
            <li>Applicable charge tags.</li>
          </ul>
          <p>Klar Travels does not guarantee modification requests.</p>
        </div>

        <h2 style={headerStyle}>7. VISA ASSISTANCE DISCLAIMER</h2>
        <div style={bodyStyle}>
          <p>Klar Travels provides visa assistance services but does not guarantee visa approval.</p>
          <p>Users are responsible for:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Providing accurate data/documentation.</li>
            <li>Ensuring passport validity.</li>
            <li>Meeting government requirements.</li>
          </ul>
          <p>Klar Travels shall not be liable for:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Visa rejection.</li>
            <li>Delays from embassies.</li>
            <li>Losses due to visa rejection or delays.</li>
          </ul>
          <p>Visa Fee is non-refundable once the application processing begins.</p>
        </div>

        <h2 style={headerStyle}>8. USER OBLIGATIONS</h2>
        <div style={bodyStyle}>
          <p>You agree NOT to:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Make fraudulent bookings.</li>
            <li>Use the platform for any illegal purpose.</li>
            <li>Attempt to hack or disrupt the platform.</li>
            <li>Copy or reproduce website content without permission.</li>
            <li>Post false reviews or information.</li>
          </ul>
          <p>Violation of these terms may result in account suspension.</p>
        </div>

        <h2 style={headerStyle}>9. PRICING ACCURACY</h2>
        <div style={bodyStyle}>
          <p>We strive to ensure accurate pricing on the platform.</p>
          <p>However:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Technical errors may result in incorrect pricing.</li>
            <li>Klar Travels reserves the right to cancel bookings affected by pricing errors.</li>
          </ul>
          <p>In such cases, users may choose to pay the correct rate or cancel for a full refund.</p>
        </div>

        <h2 style={headerStyle}>10. INTELLECTUAL PROPERTY RIGHTS</h2>
        <div style={bodyStyle}>
          <p>All website content, including:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Logo</li>
            <li>Design</li>
            <li>Text</li>
            <li>Images</li>
            <li>Graphics</li>
            <li>Software</li>
          </ul>
          <p>is owned by Klar Travels and protected by applicable intellectual property laws. Unauthorized use is strictly prohibited.</p>
        </div>

        <h2 style={headerStyle}>11. LIMITATION OF LIABILITY</h2>
        <div style={bodyStyle}>
          <p>Klar Travels acts ONLY as an intermediary and is not responsible for:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Flight delays or cancellations.</li>
            <li>Hotel quality issues.</li>
            <li>Loss of baggage.</li>
            <li>Personal injury/accidental events.</li>
            <li>Weather disruptions.</li>
            <li>Visa rejections.</li>
            <li>Acts of third-party vendors.</li>
            <li>Inconvenience to users/agents.</li>
          </ul>
          <p>Users agree to limit the amount of claims to the booking amount paid to Klar Travels.</p>
        </div>

        <h2 style={headerStyle}>12. FORCE MAJEURE</h2>
        <div style={bodyStyle}>
          <p>Klar Travels shall not be liable for any delay or failure to perform due to circumstances beyond control, including:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Natural disasters.</li>
            <li>Pandemics/Epidemics.</li>
            <li>Government restrictions.</li>
            <li>Wars or civil disturbances.</li>
            <li>Airline strikes.</li>
            <li>Technical failures.</li>
          </ul>
        </div>

        <h2 style={headerStyle}>13. THIRD-PARTY SERVICES</h2>
        <div style={bodyStyle}>
          <p>Our Platform provides access to third-party providers. We do not control:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Airlines operations.</li>
            <li>Hotel policies.</li>
            <li>Tour operator performance.</li>
            <li>Visa embassy decisions.</li>
          </ul>
          <p>Users must follow respective rules and regulations of providers.</p>
        </div>

        <h2 style={headerStyle}>14. PRIVACY & DATA PROTECTION</h2>
        <div style={bodyStyle}>
          <p>Klar Travels collects personal data, including:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Name</li>
            <li>Contact details</li>
            <li>Payment info</li>
            <li>Passport data (if required for visa/intl travel)</li>
            <li>Travel history</li>
          </ul>
          <p>Your data is handled according with the Information Technology Act, 2000 and applicable Indian laws. Refer to our "Privacy Policy" for more information.</p>
        </div>

        <h2 style={headerStyle}>15. ACCOUNT TERMINATION</h2>
        <div style={bodyStyle}>
          <p>Klar Travels reserves the right to:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Suspend user accounts.</li>
            <li>Stop service offering.</li>
            <li>Restrict platform access.</li>
          </ul>
          <p>without prior notice if Terms are violated.</p>
        </div>

        <h2 style={headerStyle}>16. GOVERNING LAW</h2>
        <div style={bodyStyle}>
          <p>These Terms shall be governed by the laws of India. Any disputes shall be subject to the jurisdiction of courts in Hyderabad, Telangana.</p>
        </div>

        <h2 style={headerStyle}>17. CHANGES TO TERMS</h2>
        <div style={bodyStyle}>
          <p>Klar Travels can modify these Terms at any time. Users are encouraged to review periodically. Continued use of the platform constitutes acceptance of revised Terms.</p>
        </div>

        <h2 style={headerStyle}>18. CONTACT DETAILS</h2>
        <div style={bodyStyle}>
          <p>Klar Travels</p>
          <p>5th Floor, HDE Blue Hope, Hi-Tech City, Madhapur, Hyderabad 500081</p>
          <p>email: support@klartravels.com</p>
          <p>Phone: +91 9901 9901 9901</p>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditions;
