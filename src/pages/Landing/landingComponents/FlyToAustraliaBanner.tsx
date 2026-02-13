import australiaBg from "../../../assets/images/flightbanner.png";

export default function FlyToAustraliaBanner() {
  return (
    <section
      className="relative w-full h-[260px] flex items-center bg-cover bg-center"
      style={{ backgroundImage: `url(${australiaBg})` }}
    >
      {/* Overlay to match design and make text readable */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/20 to-transparent" />

      <div className="relative w-full h-full flex items-center">
        <div className="page-container">
          {/* Badge */}
          <div className="inline-flex items-center rounded-full bg-red-500 px-4 py-1 mb-4 shadow-md">
            <span className="text-[11px] font-semibold text-white uppercase tracking-wide">
              Limited Time Offer
            </span>
          </div>

          {/* Heading */}
          <h2 className="text-white text-[40px] leading-tight font-bold mb-3">
            Fly To Australia
          </h2>

          {/* Sub text */}
          <p className="text-white/90 text-base max-w-xl mb-8">
            Enjoy exclusive flight deals that combine the best prices with a
            seamless, premium booking experience.
          </p>

          {/* Button */}
          <button className="inline-flex items-center justify-center rounded-md bg-white px-8 py-3 text-sm font-semibold text-gray-900 shadow hover:bg-gray-100 transition">
            Book Now
          </button>
        </div>
      </div>
    </section>
  );
}

