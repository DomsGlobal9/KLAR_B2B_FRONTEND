import maldives from "../../../assets/images/maldives.png";
import bali from "../../../assets/images/bali.png";
import greece from "../../../assets/images/greece.png";
import paris from "../../../assets/images/paris.png";

const categories = ["Beach", "Culture", "Family", "Wellness", "Adventure"];

const destinations = [
  {
    title: "Maldives",
    subtitle: "4 Nights • Flight + Hotel",
    price: "₹ 45000",
    rating: "4.8",
    image: maldives
  },
  {
    title: "Bali",
    subtitle: "4 Nights • Flight + Hotel",
    price: "₹57000",
    rating: "4.8",
    image: bali
  },
  {
    title: "Greece",
    subtitle: "4 Nights • Flight + Hotel",
    price: "₹69000",
    rating: "4.8",
    image: greece
  },
  {
    title: "Paris",
    subtitle: "4 Nights • Flight + Hotel",
    price: "₹81000",
    rating: "4.8",
    image: paris
  }
];

export default function TravelStyles() {
  return (
    <section className="w-full bg-white text-gray-900 py-12 md:py-16">
      <div className="page-container">
        <div className="mb-6 md:mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-semibold text-gray-900 mb-2">
              Explore Travel Styles
            </h2>
            <p className="text-gray-600 text-base">
              Curated lists for every kind of traveler
            </p>
          </div>

          {/* Tabs (static active on Beach to match design) */}
          <div className="inline-flex flex-wrap items-center gap-2 bg-gray-100 px-2 py-2 rounded-full border border-gray-200 shadow-sm">
            {categories.map((cat, idx) => {
              const active = idx === 0;
              return (
                <button
                  key={cat}
                  className={`px-5 py-2 rounded-full text-sm font-medium transition ${
                    active
                      ? "bg-white text-gray-900 shadow-sm border border-gray-200"
                      : "bg-transparent text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {destinations.map((dest) => (
            <div
              key={dest.title}
              className="bg-white rounded-2xl overflow-hidden shadow-lg shadow-gray-200"
            >
              <div className="relative aspect-[3/4]">
                <img
                  src={dest.image}
                  alt={dest.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 bg-white text-gray-900 text-xs font-semibold px-2.5 py-1 rounded-full shadow">
                  <span className="text-red-500">★</span>
                  <span>{dest.rating}</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-semibold mb-1 text-gray-900">{dest.title}</h3>
                <p className="text-gray-600 text-sm mb-3">{dest.subtitle}</p>
                <p className="text-red-500 text-sm font-semibold">
                  From {dest.price}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

