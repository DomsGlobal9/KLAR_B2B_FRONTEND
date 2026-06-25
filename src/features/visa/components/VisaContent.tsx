// VisaContent.tsx - COMPLETE FILE with built-in mobile search
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plane,
  Users,
  Briefcase,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Star,
  Check,
  BadgeCheck,
  TrendingUp,
  Zap,
  Hotel,
  Package,
  Car,
  Shield,
  ChevronDown,
  Calendar,
  Search,
  MapPin,
  
} from 'lucide-react';

// ─── ALL YOUR EXISTING DATA ──────────────────────────────────────────────
const VISA_TYPES = [
  {
    id: 'individual',
    title: 'Individual Travel',
    description: 'For solo travelers - Fast processing with expert guidance through every step of your visa application journey.',
    icon: Plane,
    visaType: 'Individual',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'family',
    title: 'Family / Group Travel',
    description: 'For families and groups - Fast processing with expert guidance through every step of your visa application journey.',
    icon: Users,
    visaType: 'Family/Group',
    image: 'https://images.unsplash.com/photo-1542037104857-ffbb0b9155fb?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'business',
    title: 'Business / Corporate',
    description: 'For business purposes - Fast processing with expert guidance through every step of your visa application journey.',
    icon: Briefcase,
    visaType: 'Business',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'student',
    title: 'Student / Conference',
    description: 'For education and events - Fast processing with expert guidance through every step of your visa application journey.',
    icon: GraduationCap,
    visaType: 'Student',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'other',
    title: 'Other',
    description: 'Other visa types - Fast processing with expert guidance through every step of your visa application journey.',
    icon: ({ size = 24, className = '' }: { size?: number; className?: string }) => (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>
      </svg>
    ),
    visaType: 'Other',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=800',
  },
];

const POPULAR_COUNTRIES = [
  {
    name: 'United Arab Emirates',
    badge: 'E-VISA',
    badgeColor: 'bg-blue-100 text-blue-700',
    bullets: ['Get your Visa in 2-3 Days', 'Quick & Easy Process', '100k+ Visas Processed'],
    price: '₹ 6,900',
    fee: '+ ₹999 service fees',
    offer: 'Get ₹250 Klar Tours & Attractions Voucher',
  },
  {
    name: 'Thailand',
    badge: 'DAC',
    badgeColor: 'bg-blue-100 text-blue-700',
    bullets: ['Get your Visa in 2-3 Days', '20L+ DACs Processed', 'Mandatory for Indians'],
    price: '₹ 0',
    fee: '+ ₹149 service fees',
    offer: 'Get ₹250 Klar Tours & Attractions Voucher',
  },
  {
    name: 'Vietnam',
    badge: 'E-VISA',
    badgeColor: 'bg-blue-100 text-blue-700',
    bullets: ['Get your visa in 7-8 Days', 'Quick & Easy Process', '20k+ Visas Processed'],
    price: '₹ 2,300',
    fee: '+ ₹420 service fees',
    offer: 'Get ₹250 Klar Tours & Attractions Voucher',
  },
  {
    name: 'Indonesia',
    badge: 'EVOA',
    badgeColor: 'bg-blue-100 text-blue-700',
    bullets: ['Get your visa in 2-6 Days', 'Quick & Easy Process', '15k+ Visas Processed'],
    price: '₹ 2,800',
    fee: '+ ₹420 service fees',
    offer: 'Get ₹250 Klar Tours & Attractions Voucher',
  },
];

const EUROPE_COUNTRIES = [
  { name: 'France', date: '30 Dec' },
  { name: 'Spain', date: '30 Dec' },
  { name: 'Finland', date: '03 Jan' },
  { name: 'Germany', date: '28 Dec' },
];

const REVIEWS = [
  {
    country: 'UNITED ARAB EMIRATES',
    title: 'Quick & Smooth Visa',
    text: "The experience was very nice. The customer care representative called me right on time to guide me on the documents. Got the visa much before the time mentioned. Thanks!",
    author: 'Charanjay Mangat',
    date: '30/01/2025',
    rating: 5,
  },
  { country: 'GEORGIA', title: 'Seamless Visa Process', text: "Georgia visa is a bit difficult to get, but Klar visa processing team was very smooth. Highly recommend!", author: 'Ruchir Sanghavi', date: '29/01/2025', rating: 5 },
  { country: 'INDONESIA', title: 'Easy Process & Fair Pricing', text: "Very smooth hassle free process... reasonably priced compared to other sites and I would definitely consider again upon my next travel.", author: 'Neerame Mujawar', date: '21/01/2025', rating: 5 },
  { country: 'VIETNAM', title: 'Visa at Best Price', text: "It was a great experience. Process was industry-leading and professional throughout.", author: 'Rajesh Dhawan', date: '01/01/2025', rating: 5 },
];

const WHY_KLAR = [
  { icon: Check, title: '99.3% Approval Rate', desc: 'With a visa approval rate of 99.3%, we have processed over 3,00,000 visas in just 1 year.' },
  { icon: BadgeCheck, title: 'Dedicated Visa Team', desc: 'A specialized team of visa consultants assists you on every step of the visa application process.' },
  { icon: TrendingUp, title: 'Transparent Pricing', desc: 'Transparent & clearly marked fare breakdowns ensure that there are no hidden costs.' },
];

// ─── DESKTOP COMPONENTS ──────────────────────────────────────────────────
const VisaTypeCard = ({ 
  title, 
  description, 
  icon: Icon, 
  image, 
  onClick 
}: { 
  title: string; 
  description: string; 
  icon: any; 
  image: string;
  onClick: () => void;
}) => {
  return (
    <div 
      className="w-[281px] h-[469px] bg-white rounded-[15px] border-[0.94px] border-[#E5E7EB] shadow-[0px_3.75px_5.62px_-3.75px_#0000001A,0px_9.37px_14.05px_-2.81px_#0000001A] overflow-hidden flex flex-col group transition-transform hover:-translate-y-1 cursor-pointer"
      onClick={onClick}
    >
      <div className="relative h-[160px] overflow-hidden">
        <img 
          src={image} 
          alt={title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
        />
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute top-3 right-3 bg-[#1F2A6B]/80 text-white text-[9px] font-bold px-3 py-1 rounded-full backdrop-blur-sm uppercase tracking-wider">
          Popular
        </div>
        <div className="absolute bottom-4 left-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg">
            <Icon size={20} className="text-[#1F2A6B]" />
          </div>
          <h3 className="text-white font-bold text-lg drop-shadow-md">{title}</h3>
        </div>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <p className="text-[11px] text-gray-500 leading-relaxed mb-6">
          {description}
        </p>
        <div className="space-y-3 mb-6">
          {[
            '24/7 Expert Support',
            'Document Verification',
            'Money-Back Guarantee'
          ].map((item, idx) => (
            <div key={idx} className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                <Check size={10} className="text-green-600" strokeWidth={3} />
              </div>
              <span className="text-[11px] text-gray-600 font-medium">{item}</span>
            </div>
          ))}
        </div>
        <div className="w-full h-[0.94px] bg-gray-100 mb-5" />
        <div className="flex items-center justify-between mb-8 px-1">
          <div className="flex items-center gap-2">
            <Zap size={14} className="text-orange-400 fill-orange-400" />
            <span className="text-[10px] font-bold text-gray-700">Fast Process</span>
          </div>
          <div className="flex items-center gap-2">
            <Check size={14} className="text-gray-400" strokeWidth={3} />
            <span className="text-[10px] font-bold text-gray-700">98% Success</span>
          </div>
        </div>
        <div className="mt-auto flex justify-center">
          <button className="text-[#4338CA] text-[12px] font-bold flex items-center gap-1.5 hover:gap-2.5 transition-all">
            Know More <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── HELPER ICONS ──────────────────────────────────────────────────────────
const FileText = ({ size, className }: any) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>;
const CalendarIconAlias = ({ size, className }: any) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;

// ─── MOBILE SEARCH FORM (Built-in) ──────────────────────────────────────
function MobileSearchForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    destination: '',
    visaType: 'Tourist Visa',
    travelDate: '',
    returnDate: '',
    travelers: 1,
  });
  const [isVisaTypeOpen, setIsVisaTypeOpen] = useState(false);

  const visaTypes = ['Tourist Visa', 'Business Visa', 'Student Visa', 'Family/Group Visa', 'Work Visa', 'Transit Visa'];
  const popularDestinations = ['United Arab Emirates', 'Thailand', 'Vietnam', 'Indonesia', 'Singapore', 'Malaysia'];

  const tabs = [
    { id: 'flights', label: 'Flights', icon: Plane },
    { id: 'hotels', label: 'Hotels', icon: Hotel },
    { id: 'tours', label: 'Tours & Packages', icon: Package },
    { id: 'cabs', label: 'Cabs', icon: Car },
    { id: 'visa', label: 'Visa', icon: Shield },
    { id: 'insurance', label: 'Insurance', icon: Shield },
  ];

  const handleSearch = () => {
    navigate('/visa/form', {
      state: {
        visaType: formData.visaType,
        destinationCountry: formData.destination,
        travelDate: formData.travelDate,
        returnDate: formData.returnDate,
        travelers: formData.travelers,
      }
    });
  };

  return (
    <div className="bg-gray-50 px-4 py-4 border-b border-gray-200">
      {/* Tabs */}
      <div className="overflow-x-auto mb-4" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        <div className="flex items-center gap-1 min-w-max">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === 'visa';
            return (
              <button
                key={tab.id}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  isActive ? 'bg-[#1F2A6B] text-white shadow-md' : 'bg-gray-100 text-gray-700'
                }`}
              >
                <Icon size={15} className={isActive ? 'text-white' : 'text-current'} />
                <span>{tab.label}</span>
                {isActive && <span className="ml-1 w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Form */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-4">
        <div>
          <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5 mb-1.5">
            <MapPin size={14} className="text-[#1F2A6B]" />
            DESTINATION
          </label>
          <input
            type="text"
            placeholder="Where are you going?"
            value={formData.destination}
            onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
            className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5 mb-1.5">
            <Shield size={14} className="text-[#1F2A6B]" />
            VISA TYPE
          </label>
          <button
            onClick={() => setIsVisaTypeOpen(!isVisaTypeOpen)}
            className="w-full flex items-center justify-between bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-900"
          >
            <span>{formData.visaType}</span>
            <ChevronDown size={16} className={`text-gray-400 transition-transform ${isVisaTypeOpen ? 'rotate-180' : ''}`} />
          </button>
          {isVisaTypeOpen && (
            <div className="relative">
              <div className="absolute left-0 right-0 top-1 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden z-10">
                {visaTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => {
                      setFormData({ ...formData, visaType: type });
                      setIsVisaTypeOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-50 ${
                      formData.visaType === type ? 'bg-[#1F2A6B]/5 text-[#1F2A6B] font-medium' : 'text-gray-700'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5 mb-1.5">
              <Calendar size={14} className="text-[#1F2A6B]" />
              TRAVEL DATE
            </label>
            <input
              type="date"
              value={formData.travelDate}
              onChange={(e) => setFormData({ ...formData, travelDate: e.target.value })}
              className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5 mb-1.5">
              <Calendar size={14} className="text-[#1F2A6B]" />
              RETURN DATE
            </label>
            <input
              type="date"
              value={formData.returnDate}
              onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
              className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#1F2A6B]/20"
            />
          </div>
        </div>

        <button
          onClick={handleSearch}
          className="w-full bg-[#1F2A6B] text-white text-sm font-bold py-3.5 rounded-xl hover:bg-[#162055] transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#1F2A6B]/25"
        >
          <Search size={18} />
          Search Visa
        </button>
      </div>
    </div>
  );
}

// ─── DESKTOP VIEW ──────────────────────────────────────────────────────────
function DesktopVisaContent() {
  const navigate = useNavigate();

  const handleApply = (country: string) => {
    navigate('/visa/form', { state: { visaType: 'Individual', destinationCountry: country } });
  };

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
        <section>
          <div className="text-center mb-12">
             <h2 className="text-2xl font-bold text-gray-900 mb-2">
               Select the option that best describes your travel needs
             </h2>
          </div>
          <div className="flex flex-wrap justify-start gap-[18px]">
            {VISA_TYPES.map((type) => (
              <VisaTypeCard 
                key={type.id} 
                {...type} 
                onClick={() => navigate('/visa/form', { state: { visaType: type.visaType } })}
              />
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Most-visited Countries</h2>
            <div className="flex gap-2">
              <button className="w-10 h-10 border border-gray-200 rounded-full flex items-center justify-center hover:bg-gray-50 transition-colors">
                <ChevronLeft size={20} className="text-gray-600" />
              </button>
              <button className="w-10 h-10 border border-gray-200 rounded-full flex items-center justify-center hover:bg-gray-50 transition-colors">
                <ChevronRight size={20} className="text-gray-600" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {POPULAR_COUNTRIES.map((c) => (
              <div key={c.name} className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-xl transition-shadow flex flex-col group">
                <span className={`inline-block text-[10px] font-bold px-3 py-1 rounded-full mb-4 self-start ${c.badgeColor}`}>
                  {c.badge}
                </span>
                <h3 className="text-lg font-bold text-gray-900 mb-4">{c.name}</h3>
                <ul className="space-y-3 mb-6 flex-1">
                  {c.bullets.map((b) => (
                    <li key={b} className="text-sm text-gray-600 flex items-start gap-2">
                      <Check size={16} className="text-green-500 mt-0.5 shrink-0" /> {b}
                    </li>
                  ))}
                </ul>
                <div className="mb-4">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-gray-900">{c.price}</span>
                    <span className="text-xs text-gray-500 uppercase font-medium">per adult</span>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1 font-medium">{c.fee}</p>
                </div>
                <div className="bg-green-50 text-green-700 text-xs font-semibold px-4 py-3 rounded-xl mb-4 border border-green-100 italic">
                  "{c.offer}"
                </div>
                <button
                  onClick={() => handleApply(c.name)}
                  className="w-full bg-[#1F2A6B] text-white text-sm font-bold py-3.5 rounded-xl hover:bg-[#162055] transition-all transform group-hover:scale-[1.02]"
                >
                  Apply Now
                </button>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Visit Europe!</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {EUROPE_COUNTRIES.map((c) => (
              <div key={c.name} className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-xl transition-shadow flex flex-col relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-1 h-full bg-orange-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="inline-block bg-orange-50 text-orange-600 text-[10px] font-bold px-3 py-1 rounded-full mb-20 self-start border border-orange-100">
                  STICKER VISA
                </span>
                <h3 className="text-lg font-bold text-gray-900 mb-1">{c.name}</h3>
                <p className="text-sm text-gray-500 mb-6">
                  Know your appointment date by <span className="text-gray-900 font-semibold">{c.date}</span>
                </p>
                <button
                  onClick={() => handleApply(c.name)}
                  className="mt-auto flex items-center justify-between group/btn text-[#1F2A6B] text-sm font-bold pt-4 border-t border-gray-50"
                >
                  Apply Now <ChevronRight size={18} className="transform group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">What Our Customers Say</h2>
            <div className="flex gap-2">
              <button className="w-10 h-10 border border-gray-200 rounded-full flex items-center justify-center hover:bg-gray-50 transition-colors">
                <ChevronLeft size={20} className="text-gray-600" />
              </button>
              <button className="w-10 h-10 border border-gray-200 rounded-full flex items-center justify-center hover:bg-gray-50 transition-colors">
                <ChevronRight size={20} className="text-gray-600" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {REVIEWS.map((r, i) => (
              <div key={i} className="bg-gray-50 rounded-2xl p-6 flex flex-col hover:bg-white hover:shadow-xl transition-all duration-300 border border-transparent hover:border-gray-100">
                <div className="flex justify-between items-start mb-4">
                  <p className="text-[10px] text-[#1F2A6B] font-bold uppercase tracking-wider">
                    {r.country}
                  </p>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={10} className="text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-3">{r.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed flex-1 italic">
                  "{r.text}"
                </p>
                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#1F2A6B]/10 flex items-center justify-center text-[#1F2A6B] font-bold text-xs">
                    {r.author.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-900">{r.author}</p>
                    <p className="text-[10px] text-gray-400">{r.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-[#1F2A6B] rounded-[32px] p-12 text-white">
          <h2 className="text-3xl font-bold mb-12 text-center">Experience the Klar Advantage</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {WHY_KLAR.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex flex-col items-center text-center">
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 mb-6 ring-1 ring-white/20">
                    <Icon size={32} className="text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-sm text-blue-100 leading-relaxed max-w-[250px]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Important Announcements</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-cyan-50 border border-cyan-100 rounded-[24px] p-8 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 transform scale-150 rotate-12 transition-transform group-hover:scale-175">
                <CalendarIconAlias size={80} className="text-cyan-900" />
              </div>
              <span className="inline-block bg-white text-cyan-700 text-[10px] font-bold px-4 py-1.5 rounded-full mb-6 border border-cyan-200">
                HOLIDAY NOTICE
              </span>
              <h3 className="text-xl font-bold text-gray-900 mb-3">United Arab Emirates</h3>
              <p className="text-sm text-gray-600 leading-relaxed relative z-10">
                UAE Embassies and the UAE visa/Immigration Department are expected to begin from
                29th November 2025 and continue until 2nd December 2025. This may lead to longer
                visa processing time.
              </p>
            </div>
            <div className="bg-indigo-50 border border-indigo-100 rounded-[24px] p-8 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 transform scale-150 -rotate-12 transition-transform group-hover:scale-175">
                <FileText size={80} className="text-indigo-900" />
              </div>
              <span className="inline-block bg-white text-indigo-700 text-[10px] font-bold px-4 py-1.5 rounded-full mb-6 border border-indigo-200">
                POLICY UPDATE
              </span>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Canada</h3>
              <p className="text-sm text-gray-600 leading-relaxed relative z-10">
                Approved visa duration may vary from your Application. Once approved, receive the
                full 10-year validity. Officers can issue visas for shorter periods if deemed
                necessary.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

// ─── MOBILE DETECTION ──────────────────────────────────────────────────────
const useMobile = (breakpoint: number = 768): boolean => {
  const [isMobile, setIsMobile] = useState<boolean>(
    typeof window !== 'undefined' ? window.innerWidth < breakpoint : false
  );
  
  useEffect(() => {
    const handleResize = (): void => {
      setIsMobile(window.innerWidth < breakpoint);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [breakpoint]);
  
  return isMobile;
};

// ─── MAIN EXPORT ──────────────────────────────────────────────────────────
export default function VisaContent(): React.ReactElement {
  const isMobile = useMobile();
  
  console.log('📱 Is Mobile?', isMobile);
  console.log('📐 Window width:', window.innerWidth);
  
  return (
    <>
      {/* On mobile: Show search form ABOVE everything */}
      {isMobile && <MobileSearchForm />}
      
      {/* Desktop content - always shown */}
      <DesktopVisaContent />
    </>
  );
}