// src/components/landingComponents/BookingPartnerBanner.tsx
export default function BookingPartnerBanner() {
    return (
      <section className="w-full bg-[#6e1616] text-white py-16 md:py-20">
        <div className="page-container text-center">
          <h1 className="font-[Playfair_Display] font-normal text-[48px] md:text-[64px] leading-[1.1]">
            Your complete travel booking partner
          </h1>
          <p className="mt-4 md:mt-6 text-lg md:text-2xl font-normal">
            Simple, secure bookings for flights, stays, visas, and insurance.
          </p>
          <div className="mt-8">
            <button className="px-8 py-3 rounded-md bg-white text-gray-900 font-semibold shadow hover:shadow-md transition">
              Book Now
            </button>
          </div>
        </div>
      </section>
    );
  }