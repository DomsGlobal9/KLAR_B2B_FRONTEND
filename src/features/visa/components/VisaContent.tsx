import React from 'react';
import { ChevronRight, ChevronLeft, Check, BadgeCheck, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function VisaContent() {
  const navigate = useNavigate();

  const handleVisaCardClick = (country: string) => {
    // Navigate to visa selection page
    navigate('/visa', { state: { selectedCountry: country } });
  };

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <section className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Most-visited Countries</h2>
            <div className="flex gap-2">
              <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>
              <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-6">
            <div
              onClick={() => handleVisaCardClick('United Arab Emirates')}
              className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
            >
              <div className="inline-block bg-blue-50 text-blue-600 text-xs font-semibold px-3 py-1 rounded mb-4">
                E-VISA
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">United Arab Emirates</h3>
              <ul className="space-y-2 mb-6">
                <li className="text-sm text-gray-600">Get your Visa in 2-3 Days</li>
                <li className="text-sm text-gray-600">Quick & Easy Process</li>
                <li className="text-sm text-gray-600">100k+ Visas Processed</li>
              </ul>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-2xl font-bold text-gray-900">₹ 6,900</span>
                <span className="text-sm text-gray-500">per adult + ₹ 999 service fees</span>
                <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
              </div>
              <div className="bg-emerald-50 text-emerald-700 text-xs font-medium px-3 py-2 rounded">
                Get ₹250 MMT Tours & Attractions Voucher
              </div>
            </div>

            <div
              onClick={() => handleVisaCardClick('Thailand')}
              className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
            >
              <div className="inline-block bg-blue-50 text-blue-600 text-xs font-semibold px-3 py-1 rounded mb-4">
                DAC
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">Thailand</h3>
              <ul className="space-y-2 mb-6">
                <li className="text-sm text-gray-600">Get your Visa in 2-3 Days</li>
                <li className="text-sm text-gray-600">20L+ DACs Processed</li>
                <li className="text-sm text-gray-600">Mandatory for Indians</li>
              </ul>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-2xl font-bold text-gray-900">₹ 0</span>
                <span className="text-sm text-gray-500">per adult + ₹ 149 service fees</span>
                <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
              </div>
              <div className="bg-emerald-50 text-emerald-700 text-xs font-medium px-3 py-2 rounded">
                Get ₹250 MMT Tours & Attractions Voucher
              </div>
            </div>

            <div
              onClick={() => handleVisaCardClick('Vietnam')}
              className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
            >
              <div className="inline-block bg-blue-50 text-blue-600 text-xs font-semibold px-3 py-1 rounded mb-4">
                E-VISA
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">Vietnam</h3>
              <ul className="space-y-2 mb-6">
                <li className="text-sm text-gray-600">Get your visa in 7-8 Dys</li>
                <li className="text-sm text-gray-600">Quick & Easy Process</li>
                <li className="text-sm text-gray-600">20k+ Visas Processed</li>
              </ul>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-2xl font-bold text-gray-900">₹ 2,300</span>
                <span className="text-sm text-gray-500">per adult + ₹ 420 service fees</span>
                <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
              </div>
              <div className="bg-emerald-50 text-emerald-700 text-xs font-medium px-3 py-2 rounded">
                Get ₹250 MMT Tours & Attractions Voucher
              </div>
            </div>

            <div
              onClick={() => handleVisaCardClick('Indonesia')}
              className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
            >
              <div className="inline-block bg-blue-50 text-blue-600 text-xs font-semibold px-3 py-1 rounded mb-4">
                EVOA
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">Indonesia</h3>
              <ul className="space-y-2 mb-6">
                <li className="text-sm text-gray-600">Get your visa in 2-6 Dys</li>
                <li className="text-sm text-gray-600">Quick & Easy Process</li>
                <li className="text-sm text-gray-600">15k+ Visas Processed</li>
              </ul>
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-2xl font-bold text-gray-900">₹ 2,800</span>
                <span className="text-sm text-gray-500">per adult + ₹ 420 service fees</span>
                <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
              </div>
              <div className="bg-emerald-50 text-emerald-700 text-xs font-medium px-3 py-2 rounded">
                Get ₹250 MMT Tours & Attractions Voucher
              </div>
            </div>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Visit Europe!</h2>
          <div className="grid grid-cols-4 gap-6">
            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="inline-block bg-orange-100 text-orange-600 text-xs font-semibold px-3 py-1 rounded mb-20">
                STICKER VISA
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">France</h3>
              <p className="text-sm text-gray-600 mb-4">Know your appointment date by 30 Dec</p>
              <button
                onClick={() => handleVisaCardClick('France')}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
              >
                Apply Now
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="inline-block bg-orange-100 text-orange-600 text-xs font-semibold px-3 py-1 rounded mb-20">
                STICKER VISA
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Spain</h3>
              <p className="text-sm text-gray-600 mb-4">Know your appointment date by 30 Dec</p>
              <button
                onClick={() => handleVisaCardClick('Spain')}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
              >
                Apply Now
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="inline-block bg-orange-100 text-orange-600 text-xs font-semibold px-3 py-1 rounded mb-20">
                STICKER VISA
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Finland</h3>
              <p className="text-sm text-gray-600 mb-4">Know your appointment date by 03 Jan</p>
              <button
                onClick={() => handleVisaCardClick('Finland')}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
              >
                Apply Now
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="inline-block bg-orange-100 text-orange-600 text-xs font-semibold px-3 py-1 rounded mb-20">
                STICKER VISA
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Germany</h3>
              <p className="text-sm text-gray-600 mb-4">Know your appointment date by 28 Dec</p>
              <button
                onClick={() => handleVisaCardClick('Germany')}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
              >
                Apply Now
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Visa Announcements</h2>
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-6">
              <div className="inline-block bg-cyan-100 text-cyan-700 text-xs font-semibold px-3 py-1 rounded mb-4">
                HOLIDAY
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">United Arab Emirates</h3>
              <p className="text-sm text-gray-700">
                UAE Embassies and the UAE visa/Immigration Department are expected to begin from
                29th November 2025 and continue until 2nd December 2025. This may lead to longer
                visa processing time.
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <div className="inline-block bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded mb-4">
                VISA DURATION
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Canada</h3>
              <p className="text-sm text-gray-700">
                Approved visa duration may vary from your Application. Once approved, receive the
                full 10-year validity. Officers can issue visas for shorter periods if deemed
                necessary.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Customer Reviews</h2>
            <div className="flex gap-2">
              <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>
              <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-6">
            <div className="bg-gray-50 rounded-lg p-6">
              <p className="text-xs text-gray-500 mb-2">UNITED ARAB EMIRATES</p>
              <h3 className="text-base font-bold text-gray-900 mb-3">Quick & Smooth Visa</h3>
              <p className="text-sm text-gray-600 mb-4">
                The experience was very nice. The customer care representative called me right on
                time to guide me on the documents which I didn't upload. Then I emailed him the same
                and I got the visa much before the time mentioned. Thanks
              </p>
              <p className="text-xs text-gray-500">Charanjay Mangat • 30/01/2025</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <p className="text-xs text-gray-500 mb-2">GEORGIA</p>
              <h3 className="text-base font-bold text-gray-900 mb-3">Seamless Visa Process</h3>
              <p className="text-sm text-gray-600 mb-4">
                Georgia visa is a bit difficult to get, but MMT visa processing team was very
                smoothly. Thanks
              </p>
              <p className="text-xs text-gray-500">Ruchir Sanghavi • 29/01/2025</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <p className="text-xs text-gray-500 mb-2">INDONESIA</p>
              <h3 className="text-base font-bold text-gray-900 mb-3">
                Easy Process & Fair Pricing
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                It was a very smooth hassle free process... reasonably priced compared to other
                sites and i would definitely consider again upon my next travel
              </p>
              <p className="text-xs text-gray-500">Neerame Mujawar • 21/01/2025</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <p className="text-xs text-gray-500 mb-2">VIETNAM</p>
              <h3 className="text-base font-bold text-gray-900 mb-3">Visa at Best Price</h3>
              <p className="text-sm text-gray-600 mb-4">It was great experience Industry.</p>
              <p className="text-xs text-gray-500">Rajesh Dhawan • 01/01/2025</p>
            </div>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Why Choose MakeMyTrip</h2>
          <div className="grid grid-cols-3 gap-6">
            <div className="bg-blue-50 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <div className="bg-blue-600 rounded-full p-3">
                  <Check className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">99.3% Approval Rate</h3>
                  <p className="text-sm text-gray-600">
                    With a visa approval rate of 99.3%, we have processed over 3,00,000 visas in
                    just 1 year
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <div className="bg-blue-600 rounded-full p-3">
                  <BadgeCheck className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Dedicated Visa Team</h3>
                  <p className="text-sm text-gray-600">
                    A specialized team of visa consultants assists you on every step of the visa
                    application process
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <div className="bg-blue-600 rounded-full p-3">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Transparent Pricing</h3>
                  <p className="text-sm text-gray-600">
                    Transparent & clearly marked fare breakdowns ensure that there are no hidden
                    costs
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Your Visa Library: Tips & Trends</h2>
            <div className="flex gap-2">
              <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>
              <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Increase Your Visa Approval Chances
                </h3>
                <p className="text-xs text-gray-500 mb-3">2 min read</p>
                <p className="text-sm text-gray-600 mb-4">
                  Tips to strengthen your visa application & avoid common mistakes
                </p>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Read more
                </button>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Decoding the Sticker Visa</h3>
                <p className="text-xs text-gray-500 mb-3">2 min read</p>
                <p className="text-sm text-gray-600 mb-4">
                  Unlocking access to successful sticker visa applications
                </p>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Read more
                </button>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-2">The Rise of e-Visas</h3>
                <p className="text-xs text-gray-500 mb-3">2 min read</p>
                <p className="text-sm text-gray-600 mb-4">
                  A guide to fast, hassle-free travel with e-Visas
                </p>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Read more
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
