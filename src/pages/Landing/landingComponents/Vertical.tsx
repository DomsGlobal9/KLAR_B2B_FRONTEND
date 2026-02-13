
import indian from '../../../assets/images/indiangate.png';
import Marine from '../../../assets/images/Marine Drive.png'
import Vidhana from '../../../assets/images/Vidhana Soudha.png';



const RecentSearches = () => {
  const searches = [
    {
      image: indian,
      title: "Delhi to Mumbai",
      details: "1 Adult · Economy · 2 days ago"
    },
    {
      image: Marine,
      title: "Mumbai to Dubai",
      details: "2 Adults · Business · Yesterday"
    },
    {
      image: Vidhana,
      title: "Bangalore to Singapore",
      details: "1 Adult · Economy · 3 days ago"
    }
  ];

  return (
    <div className=" bg-gray-50 py-8">
      <div className="page-container">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-serif font-normal text-gray-900">
            Recent searches
          </h1>
          <button className="text-gray-600 hover:text-gray-900 underline text-base">
            Clear all
          </button>
        </div>

        <div className="flex gap-8">
          {searches.map((search, index) => (
            <div 
              key={index}
              className="flex-1 bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img 
                  src={search.image}
                  alt={search.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  {search.title}
                </h2>
                <p className="text-gray-600 text-sm">
                  {search.details}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RecentSearches;