import React from 'react';

interface ServiceItem {
  icon: string;
  label: string;
}

const Services: React.FC = () => {
  const services: ServiceItem[] = [
    { icon: '✈️', label: 'FLIGHTS' },
    { icon: '🏨', label: 'HOTELS' },
    { icon: '🚗', label: 'CABS' },
    { icon: '🧭', label: 'TOURS &' },
    { icon: '🛡️', label: 'INSURANCE' },
    { icon: '🛂', label: 'VISA' },
    { icon: '🎁', label: 'PACKAGES' },
  ];

  return (
    <section className="py-12 md:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {services.map((service, index) => (
            <div
              key={index}
              className="flex flex-col items-center justify-center p-4 bg-gray-50 rounded-xl hover:bg-indigo-50 transition cursor-pointer group"
            >
              <span className="text-3xl sm:text-4xl mb-2 group-hover:scale-110 transition">
                {service.icon}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-gray-700 text-center">
                {service.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;