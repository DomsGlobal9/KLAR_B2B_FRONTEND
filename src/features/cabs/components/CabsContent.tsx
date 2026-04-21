import { Bell, MapPin, Search, Car, User, CheckCircle, ChevronDown, Plus } from 'lucide-react';
import { useState } from 'react';
import Footer from '@/components/layout/Footer';

export default function CabsContent() {
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const faqs = [
        {
            question: "Is there a free trial available?",
            answer: "Yes, you can try us for free for 30 days. If you want, we'll provide you with a free, personalized 30-minute onboarding call to get you up and running as soon as possible."
        },
        {
            question: "Can I change my plan later?",
            answer: "Yes, you can upgrade or downgrade your plan at any time from your settings."
        },
        {
            question: "What is your cancellation policy?",
            answer: "Cancellations made 24 hours prior to the trip start time are eligible for a full refund. Specific operator policies may vary."
        },
        {
            question: "Can other info be added to an invoice?",
            answer: "Yes, you can add GST numbers and other corporate details during the booking process or from your profile."
        }
    ];

    const upcomingBookings = [
        { id: 'TJ892395453467', name: 'ARJUN SHARMA', date: 'Jan 02 2026', time: '04:40 PM', optedIn: true },
        { id: 'TJ892395453467', name: 'ARJUN SHARMA', date: 'Jan 02 2026', time: '04:40 PM', optedIn: true },
        { id: 'TJ892395453467', name: 'ARJUN SHARMA', date: 'Jan 02 2026', time: '04:40 PM', optedIn: true }
    ];

    return (
        <div className="bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                
                {/* Recent Searches */}
                <div className="mb-16">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-2xl font-bold text-gray-900 font-outfit">Recent Searches</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden group">
                           <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-bold text-gray-900 text-lg mb-1">Mumbai → Pune</h3>
                                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">One Way</p>
                                </div>
                                <span className="bg-orange-50 text-orange-500 text-[10px] font-bold px-2 py-1 rounded tracking-wide">CONFIRMED</span>
                           </div>
                           <div className="space-y-2 mb-4">
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Tue, 24 Jun'25</span>
                                    <span className="font-medium">22:56 - 08:50 <span className="text-orange-500 text-xs">+1 day</span></span>
                                </div>
                                <p className="text-xs text-gray-400">Toyota Innova • 2 travelers • 4 luggage</p>
                           </div>
                        </div>

                        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden group">
                           <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-bold text-gray-900 text-lg mb-1">Mumbai → Pune</h3>
                                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">One Way</p>
                                </div>
                           </div>
                           <div className="space-y-2 mb-4">
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>Tue, 24 Jun'25</span>
                                    <span className="font-medium">22:56 - 08:50</span>
                                </div>
                           </div>
                        </div>
                    </div>
                </div>

                {/* Upcoming Flight Bookings */}
                <div className="mb-16">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-2xl font-bold text-gray-900 font-outfit">Upcoming flights booking</h2>
                        <div className="relative w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input 
                                type="text" 
                                placeholder="Search" 
                                className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all font-medium"
                            />
                        </div>
                    </div>

                    <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-gray-50 bg-gray-50/30">
                                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Booking ID</th>
                                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Passenger Name</th>
                                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Travel Date</th>
                                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Travel Time</th>
                                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {upcomingBookings.map((booking, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-8 py-6">
                                            <a href="#" className="text-blue-500 font-bold hover:underline decoration-2 transition-all">{booking.id}</a>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <span className="font-bold text-gray-900">{booking.name}</span>
                                                {booking.optedIn && (
                                                    <span className="bg-green-100 text-green-600 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">Opted-in</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-sm font-medium text-gray-600">{booking.date}</td>
                                        <td className="px-8 py-6 text-sm font-medium text-gray-600">{booking.time}</td>
                                        <td className="px-8 py-6 text-right">
                                            <button className="flex items-center gap-2 bg-white border border-orange-200 text-orange-500 px-4 py-2 rounded-lg text-sm font-bold ml-auto hover:bg-orange-50 transition-all shadow-sm">
                                                <Car className="w-4 h-4" />
                                                Add Cab
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* How It Works Section */}
                <div className="mb-20">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2 font-outfit">How It Works – Booking Made Simple!</h2>
                    <p className="text-gray-500 mb-10 max-w-2xl text-sm font-medium">TripJack brings you a smooth and reliable cab booking experience with a wide network of trusted operators across India.</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {[
                            { step: 1, title: 'Start with your route', desc: 'Enter the destination and number of passengers to see the best cab options.', color: 'bg-blue-100', iconColor: 'text-blue-500', icon: MapPin },
                            { step: 2, title: 'Pick the right ride', desc: 'Scroll through and choose the cab that best fits your traveller\'s comfort and needs. Simple!', color: 'bg-yellow-50', iconColor: 'text-yellow-600', icon: Car },
                            { step: 3, title: 'Share traveller details', desc: 'Add the traveller\'s contact info for pickup coordination. Special requests can be added on the review screen.', color: 'bg-red-50', iconColor: 'text-red-500', icon: User },
                            { step: 4, title: 'Confirm & relax', desc: 'After you pay, we\'ll send your voucher. Driver details will follow 24 hours prior.', color: 'bg-green-100', iconColor: 'text-green-600', icon: CheckCircle }
                        ].map((item) => (
                            <div key={item.step} className={`${item.color} rounded-2xl p-8 border border-white/50 backdrop-blur-sm shadow-sm transition-all hover:scale-105 duration-300`}>
                                <div className={`${item.iconColor} mb-4`}>
                                    <item.icon className="w-10 h-10" />
                                </div>
                                <div className="inline-block bg-white/60 px-3 py-1 rounded-lg text-[10px] font-bold text-gray-700 mb-4 uppercase tracking-widest">
                                    Step {item.step}
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-3">{item.title}</h3>
                                <p className="text-xs text-gray-600 leading-relaxed font-medium">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* FAQ Section */}
                <div className="mb-20 max-w-4xl">
                    <h2 className="text-2xl font-bold text-gray-900 mb-8 font-outfit">Frequently Asked Questions</h2>
                    <div className="flex gap-4 mb-10 overflow-x-auto pb-2 thin-scrollbar">
                        {['About TJ Cabs', 'Booking Process', 'Vehicle Options & Features', 'Pricing & Commission'].map((cat, idx) => (
                            <button 
                                key={cat} 
                                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap shadow-sm ${idx === 0 ? 'bg-orange-50 text-orange-500 border border-orange-100' : 'bg-white text-gray-500 border border-gray-100 hover:bg-gray-50'}`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-4">
                        {faqs.map((faq, idx) => (
                            <div key={idx} className="bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all shadow-sm">
                                <button 
                                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                                    className="w-full px-8 py-6 flex items-center justify-between group transition-colors hover:bg-gray-50/50"
                                >
                                    <span className="font-bold text-gray-800 text-left group-hover:text-blue-600 transition-colors">{faq.question}</span>
                                    <div className={`p-1 rounded-full border transition-all ${openFaq === idx ? 'border-orange-500 bg-orange-50 text-orange-500 rotate-180' : 'border-gray-200 text-gray-400 group-hover:border-gray-400'}`}>
                                        <Plus className={`w-4 h-4 transition-transform ${openFaq === idx ? 'rotate-45' : ''}`} />
                                    </div>
                                </button>
                                {openFaq === idx && (
                                    <div className="px-8 pb-8 text-sm text-gray-600 leading-relaxed animate-in slide-in-from-top-2 duration-300 font-medium">
                                        {faq.answer}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
}
