import { useState } from "react";
const bg = "/images/airplane-wing-sky.jpg";
const klar = "/images/klar-logo.png";
import { useNavigate } from "react-router-dom";
import { Plus, X, Zap, Search } from "lucide-react";

interface SearchState {
  from: string;
  to: string;
  departureDate: string;
  returnDate: string;
  travelers: string;
}

interface FlightSegment {
  from: string;
  to: string;
  date: string;
}

export default function HeroSection() {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [tripType, setTripType] = useState('oneway');
  const [activeTab, setActiveTab] = useState('flights');

  // Search state for One-way and Return
  const [searchState, setSearchState] = useState<SearchState>({
    from: "",
    to: "",
    departureDate: "",
    returnDate: "",
    travelers: "1 Traveler",
  });

  // Search state for Multi-city
  const [multiCityFlights, setMultiCityFlights] = useState<FlightSegment[]>([
    { from: "", to: "", date: "" },
    { from: "", to: "", date: "" },
  ]);

  const handleInputChange = (field: keyof SearchState, value: string) => {
    setSearchState(prev => ({ ...prev, [field]: value }));
  };

  const handleMultiCityChange = (index: number, field: keyof FlightSegment, value: string) => {
    const updatedFlights = [...multiCityFlights];
    updatedFlights[index] = { ...updatedFlights[index], [field]: value };
    setMultiCityFlights(updatedFlights);
  };

  const addFlightSegment = () => {
    if (multiCityFlights.length < 5) {
      setMultiCityFlights([...multiCityFlights, { from: "", to: "", date: "" }]);
    }
  };

  const removeFlightSegment = (index: number) => {
    if (multiCityFlights.length > 2) {
      setMultiCityFlights(multiCityFlights.filter((_, i) => i !== index));
    }
  };

  const handleSearch = (): void => {
    const params = new URLSearchParams();
    params.append('tripType', tripType);

    if (tripType === 'multicity') {
      // Clean up empty segments or just pass them
      params.append('flights', JSON.stringify(multiCityFlights));
    } else {
      params.append('from', searchState.from);
      params.append('to', searchState.to);
      params.append('departureDate', searchState.departureDate);
      if (tripType === 'return') {
        params.append('returnDate', searchState.returnDate);
      }
    }
    params.append('travelers', searchState.travelers);

    navigate(`/flights/${tripType}?${params.toString()}`);
  };

  return (
    <div className="relative">
      {/* ================= NAVBAR ================= */}
      <nav className="absolute top-0 left-0 right-0 z-50 flex h-[70px] md:h-[80px] items-center justify-between px-4 sm:px-8 md:px-12 lg:px-[60px]">
        {/* Mobile Menu Button */}
        <button
          className="lg:hidden text-white text-2xl hover:opacity-80 transition-opacity"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? "✕" : "☰"}
        </button>

        {/* Left Navigation - Hidden on mobile */}
        <div className="hidden lg:flex items-center gap-6 xl:gap-8">
          <a
            href="#destinations"
            className="text-white text-base lg:text-lg font-medium hover:opacity-80 transition-opacity"
          >
            Destinations
          </a>
          <a
            href="#experiences"
            className="text-white text-base lg:text-lg font-medium hover:opacity-80 transition-opacity"
          >
            Experiences
          </a>
        </div>

        {/* Logo */}
        <img
          src={klar}
          alt="Klar Logo"
          className="h-10 md:h-12 cursor-pointer"
          onClick={() => navigate('/')}
        />

        {/* Right Menu */}
        <div className="hidden lg:flex items-center gap-8 text-white">
          <a href="#" className="hover:opacity-80">Contact Us</a>
          <a href="#" className="hover:opacity-80">About Us</a>
          <button
            onClick={() => navigate('/login')}
            className="hover:opacity-80"
          >
            Login
          </button>
        </div>
      </nav>

      {/* Mobile Menu - Conditionally rendered */}
      {isMobileMenuOpen && (
        <div className="lg:hidden absolute top-[70px] left-0 right-0 bg-[#6C6B88]/90 backdrop-blur-2xl z-40 p-4 shadow-lg flex flex-col gap-4">
          <a href="#destinations" className="text-white py-2 border-b border-white/10" onClick={() => setIsMobileMenuOpen(false)}>Destinations</a>
          <a href="#experiences" className="text-white py-2 border-b border-white/10" onClick={() => setIsMobileMenuOpen(false)}>Experiences</a>
          <a href="#" className="text-white py-2 border-b border-white/10" onClick={() => setIsMobileMenuOpen(false)}>Contact Us</a>
          <a href="#" className="text-white py-2 border-b border-white/10" onClick={() => setIsMobileMenuOpen(false)}>About Us</a>
          <button
            className="bg-red-600 text-white py-3 rounded-xl font-semibold"
            onClick={() => {
              setIsMobileMenuOpen(false);
              navigate('/login');
            }}
          >
            Login | Create Account
          </button>
        </div>
      )}

      {/* ================= HERO ================= */}
      <main
        className="relative min-h-screen bg-cover bg-center"
        style={{ backgroundImage: `url(${bg})` }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#5B6B9F]/70 via-[#5B6B9F]/50 to-[#5B6B9F]/70" />

        <section className="relative z-10 max-w-7xl mx-auto px-6 sm:px-14 pt-[140px] pb-20">
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-[10px] rounded-full bg-white/10 backdrop-blur-md px-[12px] py-[5px] text-[14px] font-normal text-white border border-white/20 mb-6">
            <Zap size={15} className="fill-orange-500 text-orange-500" />
            <span className="whitespace-nowrap">
              Trusted by 2 million+ travelers worldwide
            </span>
          </div>

          {/* Heading */}
          <h1
            className="text-white mb-4"
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 400,
              fontStyle: "normal",
              fontSize: "clamp(48px, 8vw, 72px)",
              lineHeight: "1.1",
              letterSpacing: "0px",
            }}
          >
            Your Journey <br />
            Starts Here
          </h1>

          <p className="text-white/90 max-w-xl mb-10 text-lg">
            Experience seamless travel planning with real-time pricing and
            exclusive deals.
          </p>

          <div className="w-full max-w-[1000px] mx-0 rounded-[28px] bg-[#6C6B88]/40 backdrop-blur-2xl border border-white/30 shadow-[0_15px_60px_rgba(0,0,0,0.4)] p-6">
            {/* Tabs */}
            <div className="flex flex-wrap gap-3 mb-6">
              {[
                { id: 'flights', label: 'Flights', icon: 'flights.svg' },
                { id: 'hotels', label: 'Hotels', icon: 'hotel.svg' },
                { id: 'visa', label: 'Visa', icon: 'visa.svg' },
                { id: 'insurance', label: 'Insurance', icon: 'insurance.svg' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-2.5 rounded-full flex items-center gap-2 transition-all duration-200 hover:scale-105 active:scale-95 ${activeTab === tab.id
                    ? "bg-white text-blue-600 shadow-lg"
                    : "bg-white/10 text-white border border-white/20 hover:bg-white/20 backdrop-blur-sm"
                    }`}
                >
                  <img src={`src/assets/icons/${tab.icon}`} alt={tab.label} className={`w-5 h-5 ${activeTab === tab.id ? "invert-[21%] sepia-[100%] saturate-[2513%] hue-rotate-[213deg] brightness-[96%] contrast-[101%]" : "brightness-0 invert"}`} />
                  <span className="font-semibold">{tab.label}</span>
                </button>
              ))}
            </div>

            {activeTab === 'flights' ? (
              <>
                {/* Trip Type selection */}
                <div className="flex flex-wrap gap-6 text-white text-sm mb-6 bg-white/10 p-4 rounded-xl w-fit">
                  {['oneway', 'return', 'multicity'].map((type) => (
                    <label key={type} className="flex items-center gap-3 cursor-pointer group">
                      <div className="relative flex items-center justify-center">
                        <input
                          type="radio"
                          name="tripType"
                          value={type}
                          checked={tripType === type}
                          onChange={(e) => setTripType(e.target.value)}
                          className="sr-only"
                        />
                        <div className={`w-5 h-5 rounded-full border-2 border-white transition-all ${tripType === type ? 'bg-white' : 'bg-transparent'}`}>
                          {tripType === type && <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-red-600"></div>}
                        </div>
                      </div>
                      <span className={`capitalize transition-colors ${tripType === type ? 'font-bold text-white' : 'text-white/80'}`}>
                        {type.replace('oneway', 'One Way').replace('multicity', 'Multi-city')}
                      </span>
                    </label>
                  ))}
                </div>

                {/* Search Inputs */}
                {tripType !== 'multicity' ? (
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-3">
                      <label className="block text-white/70 text-[10px] uppercase font-bold mb-1 ml-1 text-xs">From</label>
                      <input
                        type="text"
                        value={searchState.from}
                        onChange={(e) => handleInputChange('from', e.target.value)}
                        className="w-full h-12 rounded-xl px-4 border-0 focus:ring-2 focus:ring-red-500 outline-none bg-white text-gray-800"
                        placeholder="DEL, New Delhi"
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-white/70 text-[10px] uppercase font-bold mb-1 ml-1 text-xs">To</label>
                      <input
                        type="text"
                        value={searchState.to}
                        onChange={(e) => handleInputChange('to', e.target.value)}
                        className="w-full h-12 rounded-xl px-4 border-0 focus:ring-2 focus:ring-red-500 outline-none bg-white text-gray-800"
                        placeholder="BLR, Bengaluru"
                      />
                    </div>
                    <div className={`${tripType === 'return' ? 'md:col-span-3' : 'md:col-span-2'}`}>
                      <label className="block text-white/70 text-[10px] uppercase font-bold mb-1 ml-1 text-xs">
                        {tripType === 'return' ? 'Departure - Return' : 'Departure'}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="date"
                          value={searchState.departureDate}
                          onChange={(e) => handleInputChange('departureDate', e.target.value)}
                          className="w-full h-12 rounded-xl px-4 border-0 focus:ring-2 focus:ring-red-500 outline-none bg-white text-gray-800"
                        />
                        {tripType === 'return' && (
                          <input
                            type="date"
                            value={searchState.returnDate}
                            onChange={(e) => handleInputChange('returnDate', e.target.value)}
                            className="w-full h-12 rounded-xl px-4 border-0 focus:ring-2 focus:ring-red-500 outline-none bg-white text-gray-800"
                          />
                        )}
                      </div>
                    </div>
                    <div className={`${tripType === 'return' ? 'md:col-span-3' : 'md:col-span-2'}`}>
                      <label className="block text-white/70 text-[10px] uppercase font-bold mb-1 ml-1 text-xs">Travelers</label>
                      <input
                        type="text"
                        value={searchState.travelers}
                        onChange={(e) => handleInputChange('travelers', e.target.value)}
                        className="w-full h-12 rounded-xl px-4 border-0 focus:ring-2 focus:ring-red-500 outline-none bg-white text-gray-800"
                        placeholder="1 Traveler"
                      />
                    </div>
                    <div className="md:col-span-2 flex items-end">
                      <button
                        onClick={handleSearch}
                        className="w-full h-12 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 active:scale-95 transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-red-900/20"
                      >
                        <Search size={20} />
                        <span>Search</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {multiCityFlights.map((flight, index) => (
                      <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                        <div className="md:col-span-3">
                          {index === 0 && <label className="block text-white/70 text-[10px] uppercase font-bold mb-1 ml-1 text-xs">From</label>}
                          <input
                            type="text"
                            value={flight.from}
                            onChange={(e) => handleMultiCityChange(index, 'from', e.target.value)}
                            className="w-full h-12 rounded-xl px-4 border-0 focus:ring-2 focus:ring-red-500 outline-none bg-white text-gray-800"
                            placeholder="From"
                          />
                        </div>
                        <div className="md:col-span-3">
                          {index === 0 && <label className="block text-white/70 text-[10px] uppercase font-bold mb-1 ml-1 text-xs">To</label>}
                          <input
                            type="text"
                            value={flight.to}
                            onChange={(e) => handleMultiCityChange(index, 'to', e.target.value)}
                            className="w-full h-12 rounded-xl px-4 border-0 focus:ring-2 focus:ring-red-500 outline-none bg-white text-gray-800"
                            placeholder="To"
                          />
                        </div>
                        <div className="md:col-span-3">
                          {index === 0 && <label className="block text-white/70 text-[10px] uppercase font-bold mb-1 ml-1 text-xs">Departure</label>}
                          <input
                            type="date"
                            value={flight.date}
                            onChange={(e) => handleMultiCityChange(index, 'date', e.target.value)}
                            className="w-full h-12 rounded-xl px-4 border-0 focus:ring-2 focus:ring-red-500 outline-none bg-white text-gray-800"
                          />
                        </div>
                        <div className="md:col-span-3 flex gap-2">
                          {multiCityFlights.length > 2 && (
                            <button
                              onClick={() => removeFlightSegment(index)}
                              className="h-12 w-12 rounded-xl bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
                            >
                              <X size={20} />
                            </button>
                          )}
                          {index === multiCityFlights.length - 1 && multiCityFlights.length < 5 && (
                            <button
                              onClick={addFlightSegment}
                              className="flex-1 h-12 rounded-xl bg-white/10 text-white flex items-center justify-center gap-2 hover:bg-white/20 transition-colors"
                            >
                              <Plus size={20} />
                              <span className="text-sm">Add Flight</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                    <div className="flex justify-between items-center pt-4">
                      <div className="flex-1 max-w-[200px]">
                        <label className="block text-white/70 text-[10px] uppercase font-bold mb-1 ml-1 text-xs">Travelers</label>
                        <input
                          type="text"
                          value={searchState.travelers}
                          onChange={(e) => handleInputChange('travelers', e.target.value)}
                          className="w-full h-12 rounded-xl px-4 border-0 focus:ring-2 focus:ring-red-500 outline-none bg-white text-gray-800"
                          placeholder="1 Traveler"
                        />
                      </div>
                      <button
                        onClick={handleSearch}
                        className="h-12 px-10 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 active:scale-95 transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-red-900/20"
                      >
                        <Search size={20} />
                        <span>Search Flights</span>
                      </button>
                    </div>
                  </div>
                )}

                <p className="mt-6 text-sm text-white/90 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                  Live prices • Best deals guaranteed • 24/7 Support
                </p>
              </>
            ) : (
              <div className="min-h-[200px] flex flex-col items-center justify-center text-white text-center">
                <h3 className="text-2xl font-semibold mb-2 capitalize">{activeTab} Booking Coming Soon</h3>
                <p className="text-white/70">We are currently integrating {activeTab} booking services. Stay tuned!</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
