import { Phone, Mail, MapPin } from "lucide-react";

export default function TourConsultationSection() {
  return (
    <section className="bg-[#F8F8F8] py-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          {/* Left Content */}
          <div>
            <h2 className="leading-none">
              <span
                className="block text-6xl font-light"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: '#D4AF37',
                  fill: '#D4AF37'
                }}
              >
                Your
              </span>

              <span className="block text-[#1A1F4D] text-7xl font-bold mt-2"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  lineHeight: '60px',
                  letterSpacing: '-1px'
                }}>
                Extraordinary
              </span>

              <span className="block text-[#1A1F4D] text-7xl font-bold"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  lineHeight: '60px',
                  letterSpacing: '-1px'
                }}>
                Journey
              </span>

              <span
                className="block text-6xl font-light mt-2"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: '#D4AF37',
                  fill: '#D4AF37'
                }}
              >
                Awaits
              </span>
            </h2>

            <p
              className="mt-10 max-w-xl mx-auto text-center text-[#45556C]"
              style={{
                fontFamily: "'Inter', sans-serif",
                fontWeight: 400,
                fontSize: '20px',
                lineHeight: '30px'
              }}
            >
              Curated for You. Connect with our lifestyle curators to craft
              your personalized KLAR World experience. Every journey starts
              with your unique story, transforming it into luxury.
            </p>

            <div className="mt-14 space-y-8">
              <div className="flex items-start gap-5">
                <div className="w-16 h-16 rounded-xl border flex items-center justify-center bg-white">
                  <Phone className="w-6 h-6 text-[#592424]" />
                </div>

                <div>
                  <h4 className="font-semibold text-xl text-black">
                    Available upon consultation request
                  </h4>
                  <p className="text-[#45556C]">
                    24/7 Global Concierge Service
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-5">
                <div className="w-16 h-16 rounded-xl border flex items-center justify-center bg-white">
                  <Mail className="w-6 h-6 text-[#592424]" />
                </div>

                <div>
                  <h4 className="font-semibold text-xl text-black">
                    curators@klarworld.com
                  </h4>
                  <p className="text-[#45556C]">
                    Connect with our lifestyle curators
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-5">
                <div className="w-16 h-16 rounded-xl border flex items-center justify-center bg-white">
                  <MapPin className="w-6 h-6 text-[#592424]" />
                </div>

                <div>
                  <h4 className="font-semibold text-xl text-black">
                    Global Luxury Network
                  </h4>
                  <p className="text-[#45556C]">
                    Personalized experiences worldwide
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div>
            <h2
              className="mb-10 text-center"
              style={{
                fontFamily: "'Playfair Display', serif",
                fontWeight: 700,
                fontStyle: 'bold',
                fontSize: '40px',
                lineHeight: '60px',
                letterSpacing: '-1px',
                color: '#1A2B6B'
              }}
            >
              Begin Your Extraordinary Journey
            </h2>
            <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-semibold mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    placeholder="Your name"
                    className="w-full border rounded-xl p-4"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    placeholder="Your@email.com"
                    className="w-full border rounded-xl p-4"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-2">
                  Phone *
                </label>
                <input
                  type="text"
                  placeholder="Phone"
                  className="w-full border rounded-xl p-4"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-semibold mb-2">
                    Interest *
                  </label>

                  <select className="w-full border rounded-xl p-4">
                    <option>Select</option>
                    <option>Luxury Travel</option>
                    <option>Private Villas</option>
                    <option>Yachts</option>
                    <option>Experiences</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-2">
                    Budget Range
                  </label>

                  <input
                    type="text"
                    placeholder="Enter budget range"
                    className="w-full border rounded-xl p-4"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-2">
                  Timeline
                </label>

                <input
                  type="date"
                  className="w-full border rounded-xl p-4"
                />
              </div>

              <div>
                <label className="block font-semibold mb-2">
                  Tell us about your vision *
                </label>

                <textarea
                  rows={6}
                  placeholder="Share your vision for extraordinary living..."
                  className="w-full border rounded-xl p-4 resize-none"
                />
              </div>

              <button
                type="submit"
                className="text-white px-10 py-4 rounded-xl font-semibold hover:opacity-90 transition"
                style={{
                  background: 'linear-gradient(90deg, #451819 0%, #592424 100%)'
                }}
              >
                Submit Request
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

