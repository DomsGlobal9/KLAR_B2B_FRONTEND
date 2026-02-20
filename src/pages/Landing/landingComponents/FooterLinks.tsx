import { Facebook, Twitter, Instagram, Linkedin, Youtube } from 'lucide-react';

const tabs = [
  "Popular Flight Routes",
  "Top Flight Routes",
  "Trending Flight Routes",
  "Airlines",
  "Popular Airlines Routes"
];

const columns = [
  [
    "Pune to Kolkata Flights",
    "Mumbai to Ayodhya Flights",
    "Mumbai to Bagdogra Flights",
    "Jaipur to Mumbai Flights"
  ],
  [
    "Patna to Bengaluru Flights",
    "Guwahati to Kolkata Flights",
    "Mumbai to Kochi Flights",
    "Bhubaneswar to Bengaluru Flights"
  ],
  [
    "Varanasi to Bengaluru Flights",
    "Delhi to Navi Mumbai Flights",
    "New Delhi to Kochi Flights",
    "Bengaluru to Gorakhpur Flights"
  ],
  [
    "Jammu to Srinagar Flights",
    "Navi Mumbai to Delhi Flights",
    "Kochi to New Delhi Flights",
    "Bengaluru to Kochi Flights"
  ],
  [
    "Hyderabad to Tirupati Flights",
    "Mumbai to Gorakhpur Flights",
    "Indore to New Delhi Flights",
    "Ahmedabad to Kolkata Flights"
  ]
];

const importantLinks = [
  "Indigo Flight Status",
  "Air India Flight Status",
  "Spicejet Flight Status",
  "Flight Status",
  "Student Flight Booking",
  "Senior Citizen Flight Booking",
  "Armed Forces Flight Booking",
  "Air India Express Flight Status",
  "International Flights",
  "Flights Offers",
  "Web Check-in Online",
  "Air India Express Web Check-in",
  "Air India Web Check-in",
  "SpiceJet Web Check-in",
  "Akasa Air Web Check-in",
  "Responsible Disclosure",
  "Indigo Web Check-in"
];

export default function FooterLinks() {
  return (
    <footer
      className="w-full bg-[#F8F9FA] flex flex-col items-center"
      style={{
        minHeight: "422px",
        padding: "34px 60px"
      }}
    >
      <div
        className="flex flex-col"
        style={{
          width: "100%",
          maxWidth: "1280px",
          gap: "34px"
        }}
      >
        {/* Container 1: Tabs & Columns */}
        <div
          className="flex flex-col"
          style={{
            minHeight: "162px",
            gap: "24px"
          }}
        >
          {/* Tabs row */}
          <div className="flex flex-wrap gap-8 text-[14px] font-medium text-gray-700 border-b border-gray-100">
            {tabs.map((label, idx) => (
              <button
                key={label}
                className={`pb-2 border-b-2 transition-colors ${idx === 0 ? "border-red-500 text-red-500" : "border-transparent hover:text-gray-900"
                  }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Columns */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 text-[13px] text-gray-500">
            {columns.map((col, i) => (
              <div key={i} className="flex flex-col gap-2">
                {col.map((item) => (
                  <div key={item} className="hover:text-gray-800 cursor-pointer transition-colors">
                    {item}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Container 2: Important Links */}
        <div
          className="flex flex-col"
          style={{
            minHeight: "77px",
            gap: "12px"
          }}
        >
          <h3 className="text-[14px] font-semibold text-gray-600">
            Important Links
          </h3>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-[12px] text-gray-500">
            {importantLinks.map((link) => (
              <span key={link} className="hover:text-gray-800 cursor-pointer transition-colors">
                {link}
              </span>
            ))}
          </div>
        </div>

        {/* Last Container: Bottom Bar */}
        <div
          className="flex flex-col md:flex-row items-center justify-between border-t border-[#E5E7EB] pt-4"
          style={{
            height: "43px"
          }}
        >
          <div className="flex items-center gap-6">
            <span className="text-[12px] text-gray-500">
              © 2025 Flight. All brands are trademarks of their respective owners.
            </span>
            <div className="hidden lg:flex items-center gap-4 text-[12px] text-gray-500">
              <span className="cursor-pointer hover:text-gray-800">Privacy</span>
              <span className="cursor-pointer hover:text-gray-800">Terms of Use</span>
              <span className="cursor-pointer hover:text-gray-800">Careers</span>
              <span className="cursor-pointer hover:text-gray-800">Customer Service</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Facebook size={18} className="text-gray-500 hover:text-blue-600 cursor-pointer transition-colors" />
            <div className="w-5 h-5 bg-gray-500 rounded-full flex items-center justify-center hover:bg-black transition-colors cursor-pointer">
              <Twitter size={12} className="text-white" />
            </div>
            <Instagram size={18} className="text-gray-500 hover:text-pink-600 cursor-pointer transition-colors" />
            <Linkedin size={18} className="text-gray-500 hover:text-blue-700 cursor-pointer transition-colors" />
            <Youtube size={18} className="text-gray-500 hover:text-red-600 cursor-pointer transition-colors" />
          </div>
        </div>
      </div>
    </footer>
  );
}

