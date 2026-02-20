
import resorts from '../../../assets/images/resorts.png';
import villas from '../../../assets/images/villas.png';
import apartments from '../../../assets/images/apartments.png';
import cabins from '../../../assets/images/cabins.png';
import beachfront from '../../../assets/images/beachfront.png';
import luxury from '../../../assets/images/luxury.png';

const PropertyTypeGrid = () => {
  const propertyTypes = [
    {
      image: resorts,
      label: "Resorts"
    },
    {
      image: villas,
      label: "Villas"
    },
    {
      image: apartments,
      label: "Apartments"
    },
    {
      image: cabins,
      label: "Cabins"
    },
    {
      image: beachfront,
      label: "Beachfront"
    },
    {
      image: luxury,
      label: "Luxury"
    }
  ];

  return (
    <div className="w-full bg-white py-8 md:py-12">
      <div className="page-container">
        <h2 className="text-3xl md:text-4xl font-serif font-normal text-blue-900 mb-8 md:mb-10">
          Browse by Property Type
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
          {propertyTypes.map((property, index) => (
            <div
              key={index}
              className="flex flex-col cursor-pointer group"
            >
              <div className="relative overflow-hidden rounded-2xl mb-3 aspect-square">
                <img
                  src={property.image}
                  alt={property.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <h3 className="text-white text-center text-sm md:text-base font-medium">
                {property.label}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PropertyTypeGrid;
