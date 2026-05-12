import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../routes/routes.config';

const Footer = () => {
  const sections = [
    {
      title: "POPULAR FLIGHT ROUTES",
      links: ["IndiGo to Kolkata Flights", "Indigo to Amritsar Flights", "Mumbai to Baroda Flights", "Jaipur to Mumbai Flights"]
    },
    {
      title: "TOP FLIGHT ROUTES",
      links: ["Patna to Bengaluru Flights", "Guwahati to New Delhi Flights", "Mumbai to Kochi Flights", "Bhubaneswar to Bengaluru Flights"]
    },
    {
      title: "TRENDING FROM VARANASI",
      links: ["Varanasi to Bengaluru Flights", "Delhi to New Delhi Flights", "New Delhi to Kochi Flights", "Bengaluru to Gwalior Flights"]
    },
    {
      title: "ALL INDIA",
      links: ["Jammu to Srinagar Flights", "Navi Mumbai to Goa Flights", "Kochi to New Delhi Flights", "Bengaluru to Kochi Flights"]
    },
    {
      title: "POPULAR AIRBASE ROUTES",
      links: ["Hyderabad to Tirupati Flights", "Mumbai to Chandigarh Flights", "Indore to New Delhi Flights", "Ahmedabad to Kolkata Flights"]
    }
  ];

  const importantLinks = [
    "IndiGo Flight Status", "Air India Flight Status", "SpiceJet Flight Status", "Flight Status", "Vistara Flight Status", "GoFirst Flight Status", "AirAsia India Flight Status", "Air India Express Flight Status",
    "International Flights", "AirAsia Offers", "Air India Check-in Online", "Air India Express Test Check-in", "Air India Web Check-in", "AirAsia Net Web Check-in", "AirAsia Net PNR Status", "Responsive Disclosure", "IndiGo Web Check-in"
  ];

  return (
    <footer className="bg-[#f8f9fa] text-[#4a4a4a] pt-10 pb-6 border-t border-gray-200 font-['Outfit'] mt-auto">
      <div className="max-w-7xl mx-auto px-4">
        {/* Route Sections */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-10">
          {sections.map((section, idx) => (
            <div key={idx}>
              <h4 className="text-[11px] font-bold text-[#FF5A5F] mb-4 uppercase tracking-wider">{section.title}</h4>
              <ul className="space-y-2">
                {section.links.map((link, lIdx) => (
                  <li key={lIdx}>
                    <a href="#" className="text-[10px] hover:text-[#FF5A5F] transition-colors">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Important Links */}
        <div className="mb-10">
          <h4 className="text-[11px] font-bold text-gray-800 mb-4 uppercase tracking-wider">IMPORTANT LINKS</h4>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {/* B2B Login - Added as first item */}
            <Link
              to={ROUTES.LOGIN}
              className="text-[10px] hover:text-[#FF5A5F] transition-colors border-r border-gray-300 pr-4 last:border-0"
            >
              B2B Login
            </Link>
            {importantLinks.map((link, idx) => (
              link === "Privacy Policy" ? (
                <Link key={idx} to={ROUTES.PRIVACY_POLICY} className="text-[10px] hover:text-[#FF5A5F] transition-colors border-r border-gray-300 pr-4 last:border-0">{link}</Link>
              ) : (
                <a key={idx} href="#" className="text-[10px] hover:text-[#FF5A5F] transition-colors border-r border-gray-300 pr-4 last:border-0">{link}</a>
              )
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-200 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-wrap items-center gap-4 text-[10px]">
            <span>© {new Date().getFullYear()} Klar. All brands are trademarks of their respective owners.</span>
            <Link to={ROUTES.PRIVACY_POLICY} className="hover:text-[#FF5A5F]">Privacy Policy</Link>
            <Link to={ROUTES.TERMS_AND_CONDITIONS} className="hover:text-[#FF5A5F]">Terms of Use</Link>
            <a href="#" className="hover:text-[#FF5A5F]">Careers</a>
            <a href="#" className="hover:text-[#FF5A5F]">Customer Service</a>
          </div>

          <div className="flex items-center gap-4">
            <a href="#" className="text-gray-500 hover:text-[#FF5A5F]"><FaFacebook size={16} /></a>
            <a href="#" className="text-gray-500 hover:text-[#FF5A5F]"><FaTwitter size={16} /></a>
            <a href="#" className="text-gray-500 hover:text-[#FF5A5F]"><FaInstagram size={16} /></a>
            <a href="#" className="text-gray-500 hover:text-[#FF5A5F]"><FaLinkedin size={16} /></a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;