interface ChooseYourSpaceProps {
  className?: string;
  onSelectSpace?: (space: string) => void;
}

export default function ChooseYourSpace({ className = '', onSelectSpace }: ChooseYourSpaceProps) {
  const spaces = [
    {
      id: 'resorts',
      name: 'Resorts',
      image: '/images/Resort.png',
    },
    {
      id: 'villas',
      name: 'Villas',
      image: '/images/Villa.png',
    },
    {
      id: 'apartments',
      name: 'Apartments',
      image: '/images/Resort.png',
    },
    {
      id: 'cabins',
      name: 'Cabins',
      image: '/images/Cabin.png',
    },
    {
      id: 'beachfront',
      name: 'Beachfront',
      image: '/images/Beach.png',
    },
    {
      id: 'cottages',
      name: 'Cottages',
      image: '/images/Cabin.png',
    },
  ];

  return (
    <div className={`w-full ${className}`}>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <h2
          className="text-2xl md:text-3xl lg:text-4xl font-bold mb-6"
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 500,
            fontStyle: "medium",
            fontSize: "32px",
            lineHeight: "100%",
            letterSpacing: "-1px",
            color: "#7F0909",
          }}
        >
          Choose Your Space
        </h2>

        {/* Space Categories - All in one line */}
        <div className="flex items-center gap-8 md:gap-12 lg:gap-16 overflow-x-auto pb-4 scrollbar-hide">
          {spaces.map((space) => {
            return (
              <div key={space.id} className="flex flex-col items-center flex-shrink-0">
                <button
                  onClick={() => onSelectSpace?.(space.id)}
                  className="group flex flex-col items-center transition-all duration-300 hover:scale-105"
                >
                  {/* Square Image */}
                  <div className="w-28 h-28 md:w-32 md:h-32 lg:w-40 lg:h-40 flex-shrink-0 rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300">
                    <img
                      src={space.image}
                      alt={space.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Text below image */}
                  <span
                    className="text-sm md:text-base lg:text-lg font-medium text-[#1A1F4D] mt-3 text-center whitespace-nowrap"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  >
                    {space.name}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}