import { Link } from '@mui/material';

const PopularDestinationsFooterSection = () => {
  const sections = [
    {
      links: ["Flights to Goa", "Flights to Mumbai", "Flights to Delhi", "Flights to Bangalore"]
    },
    {
      links: ["Hotels in Dubai", "Hotels in Singapore", "Hotels in Bangkok", "Hotels in London"]
    },
    {
      links: ["Villas in Lonavala", "Homestays in Coorg", "Resorts in Maldives", "Cottages in Manali"]
    },
    {
      links: ["Weekend Getaways", "Luxury Honeymoon", "Business Travel", "Visa Assistance"]
    }
  ];

  return (
    <footer className="w-full bg-white py-12 px-6 sm:px-12 lg:px-24 border-t border-gray-100">
      {/* Increased max-width to screen-2xl for ultra-wide monitors */}
      <div className="max-w-screen-2xl mx-auto">
        {/* Section Title */}
        <h3 className="text-[#1a1a1a] font-serif text-xl font-bold mb-10 tracking-tight">
          Popular Destinations
        </h3>

        {/* Links Grid - Adjusted gap for large screens */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-12 xl:gap-x-20">
          {sections.map((section, sectionIdx) => (
            <div key={sectionIdx} className="flex flex-col space-y-3.5">
              {section.links.map((link, linkIdx) => (
                <Link
                  key={linkIdx}
                  href="#"
                  underline="none"
                  sx={{
                    color: '#94a3b8',
                    fontSize: '0.95rem',
                    fontFamily: 'inherit', 
                    whiteSpace: 'nowrap', 
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      color: '#475569',
                      transform: 'translateX(4px)', 
                    },
                  }}
                >
                  {link}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
};

export default PopularDestinationsFooterSection;