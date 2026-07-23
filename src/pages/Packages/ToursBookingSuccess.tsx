import React from 'react';
import { Check, PhoneCall, Mail, Luggage } from 'lucide-react';
import ToursAndPackagesNavbar from './ToursAndPackagesNavbar';

export default function ToursBookingSuccess() {
  return (
    <div className="w-full min-h-screen bg-white font-sans text-[#0F172A] flex flex-col justify-between">
      {/* Navbar Container */}
      <header className="w-full bg-white border-b border-gray-100 shadow-xs px-4 sm:px-8 py-3">
        <div className="w-full max-w-[1400px] mx-auto">
          <ToursAndPackagesNavbar />
        </div>
      </header>

      {/* Main Success Section */}
      <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-12 text-center flex-grow flex flex-col justify-center items-center">
        {/* Green Checkmark Badge */}
        <div className="w-20 h-20 sm:w-24 sm:h-24 bg-[#D1FAE5] rounded-full flex items-center justify-center mb-6 shadow-xs">
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#10B981] rounded-full flex items-center justify-center text-white">
            <Check className="w-7 h-7 sm:w-8 sm:h-8 stroke-[3]" />
          </div>
        </div>

        {/* Heading & Subtext */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0F172A] tracking-tight mb-3">
          We will Reach Out to You Soon
        </h1>
        <p className="text-sm sm:text-base text-gray-500 font-normal max-w-lg mx-auto mb-16 leading-relaxed">
          Thank you for your enquiry. Our travel expert will contact you shortly to begin curating your perfect escape.
        </p>

        {/* What's Next Section */}
        <div className="w-full max-w-3xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] mb-10">
            What's Next?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            {/* Step 1 */}
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-[#ECFDF5] flex items-center justify-center mb-3">
                <PhoneCall className="w-5 h-5 text-[#10B981]" />
              </div>
              <h3 className="text-base font-bold text-[#0F172A] mb-1">
                Expert Assistance
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 leading-snug">
                Our travel expert will contact you within 24 hours.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-[#EFF6FF] flex items-center justify-center mb-3">
                <Mail className="w-5 h-5 text-[#3B82F6]" />
              </div>
              <h3 className="text-base font-bold text-[#0F172A] mb-1">
                Check Your Email
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 leading-snug">
                We've sent a confirmation email with your request details.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-[#FFF7ED] flex items-center justify-center mb-3">
                <Luggage className="w-5 h-5 text-[#F97316]" />
              </div>
              <h3 className="text-base font-bold text-[#0F172A] mb-1">
                Get Ready to Travel
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 leading-snug">
                Sit back and relax, we'll handle the rest for you!
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}