

export default function TravelFeatureCards() {
  const features = [
    {
      icon: "🔔",
      title: "Price Drop Alert",
      description: "Flights to Dubai are down 20%",
      gradient: "from-purple-400 to-pink-400"
    },
    {
      icon: "🎁",
      title: "Bundle & Save",
      description: "Save up to ₹5k on Flight + Hotel",
      gradient: "from-purple-500 to-blue-500"
    },
    {
      icon: "💎",
      title: "Best Deal",
      description: "Flights to Dubai are down 20%",
      gradient: "from-pink-400 to-purple-500"
    },
    {
      icon: "⭐",
      title: "Smart Travel",
      description: "Seamless planning, zero stress",
      gradient: "from-purple-500 to-pink-500"
    },
    {
      icon: "✨",
      title: "Smooth Journeys",
      description: "Effortless travel at every step",
      gradient: "from-blue-400 to-purple-400"
    }
  ];

  return (
    <div className="w-full bg-gradient-to-br from-gray-50 to-gray-100 py-4 sm:py-6 md:py-8">
      <div className="page-container">
        <div className="flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap justify-between gap-2 sm:gap-2 md:gap-2 min-h-[70.25px] items-stretch">
          {features.map((feature, index) => (
            <div
              key={index}
              className="flex-1 sm:flex-[1_1_calc(50%-0.25rem)] lg:flex-[1_1_auto] bg-white rounded-2xl p-3 sm:p-4 shadow-sm hover:shadow-md transition-all duration-300 border border-gray-200 min-h-[70.25px]"
            >
              <div className="flex items-center gap-2 sm:gap-3 h-full">
                {/* Icon */}
                <div className={`w-8 h-8 sm:w-9 sm:h-10 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                  <span className="text-lg sm:text-xl">{feature.icon}</span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-gray-900 font-bold text-sm sm:text-base mb-0.5 truncate">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 text-xs leading-tight truncate">
                    {feature.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}