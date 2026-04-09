import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import FlightIcon from '@mui/icons-material/Flight';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import BeachAccessOutlinedIcon from '@mui/icons-material/BeachAccessOutlined';
import EditNoteIcon from '@mui/icons-material/EditNote';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';

const WhyKlarSection = () => {
  const features = [
    {
      icon: <FlightIcon className="text-red-500" />,
      title: "Search Flights and Hotels with Exclusive Deals",
      content: "Discover hidden rates and bundle offers. We negotiate directly with providers to ensure you get prices not available on the open market."
    },
    {
      icon: <ShieldOutlinedIcon className="text-red-500" />,
      title: "Enjoy Secure Flight Bookings with Protection",
      content: "Your peace of mind is our priority. Every booking includes standard fraud protection and secure SSL checkout protocols."
    },
    {
      icon: <BeachAccessOutlinedIcon className="text-red-500" />,
      title: "Holiday Options for Every Budget and Interest",
      content: "Whether you're looking for a luxury villa or a cozy mountain cabin, our filters help you find the perfect match for your wallet."
    },
    {
      icon: <EditNoteIcon className="text-red-500" />,
      title: "Customize Your Trip with Best Combinations",
      content: "Our smart engine suggests the best flight and hotel pairings to save you time and maximize your travel experience."
    },
    {
      icon: <ConfirmationNumberOutlinedIcon className="text-red-500" />,
      title: "Skip the Ticket Queue for Monument Visits",
      content: "Don't waste your vacation standing in line. Get instant digital access to top global attractions directly through our app."
    },
    {
      icon: <LocalOfferOutlinedIcon className="text-red-500" />,
      title: "Get New Deals Every Season for Flights and Hotels",
      content: "Our seasonal 'Flash Sales' offer up to 40% off on trending destinations during peak and off-peak seasons."
    },
    {
      icon: <SupportAgentIcon className="text-red-500" />,
      title: "Customer Support Backed by Millions of Satisfied Travelers",
      content: "Our 24/7 global concierge service ensures that help is only a click away, no matter what time zone you are in."
    }
  ];

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4 sm:p-8 md:p-12 lg:p-20">
      {/* Main Container Card */}
      <div className="w-full max-w-[1600px] bg-white rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.1)] overflow-hidden border border-gray-100">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 p-6 sm:p-10 lg:p-20 items-center">
          
          {/* Left Column: Text & Accordions (Span 7) */}
          <div className="lg:col-span-7 order-2 lg:order-1">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-10 text-gray-900 tracking-tight">
              Why Klar?
            </h2>
            
            <div className="space-y-1">
              {features.map((f, index) => (
                <Accordion 
                  key={index} 
                  elevation={0} 
                  disableGutters
                  className="bg-transparent"
                  sx={{
                    '&:before': { display: 'none' },
                    borderBottom: '1px solid #f3f4f6',
                    '&.Mui-expanded': { margin: 0 }
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon className="text-gray-400" />}
                    sx={{ px: 0, py: 1.5 }}
                  >
                    <div className="flex items-center gap-4 sm:gap-6">
                      <div className="flex-shrink-0 scale-110">
                        {f.icon}
                      </div>
                      <Typography className="text-sm sm:text-base lg:text-lg font-semibold text-gray-700 leading-tight">
                        {f.title}
                      </Typography>
                    </div>
                  </AccordionSummary>
                  <AccordionDetails sx={{ pl: { xs: 8, sm: 10 }, pr: 2, pb: 3 }}>
                    <Typography className="text-gray-500 text-sm sm:text-base leading-relaxed">
                      {f.content}
                    </Typography>
                  </AccordionDetails>
                </Accordion>
              ))}
            </div>
          </div>

          {/* Right Column: Visual Composition (Span 5) */}
          <div className="lg:col-span-5 order-1 lg:order-2 relative px-4 sm:px-10 lg:px-0 mb-12 lg:mb-0">
            {/* Background Decorative Path */}
            <div className="absolute -top-10 -right-4 w-24 h-24 hidden xl:block opacity-20">
               <svg viewBox="0 0 100 100" fill="none" className="text-blue-900 stroke-current stroke-[2] stroke-dasharray-[4,4]">
                 <path d="M10 90 C 20 60, 80 40, 90 10" />
                 <circle cx="90" cy="10" r="4" fill="currentColor" />
               </svg>
            </div>

            {/* Main Portrait Image */}
            <div className="relative rounded-[1.5rem] overflow-hidden shadow-xl aspect-[3/4] w-full max-w-[450px] mx-auto group">
              <img 
                src="/src/assets/images/why_klar_img_1.jpg" 
                alt="Vacation Sunset" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              
              {/* Logo Overlay */}
              <div className="absolute top-6 left-6 sm:top-8 sm:left-8  p-4 rounded-xl ">
                <img 
                src="/src/assets/images/klar_travels_logo.png"
                alt="Klar Travels" 
                className="h-16 md:h-20 w-auto object-contain"
              />
              </div>
            </div>

            {/* Floating Inset Image (Airplane) */}
            <div className="absolute -bottom-6 right-0 sm:-right-8 lg:-right-4 w-2/3 max-w-[320px] bg-white p-2 rounded-2xl shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-500">
              <div className="rounded-xl overflow-hidden border-2 border-white">
                <img 
                  src="/src/assets/images/why_klar_img_2.jpg" 
                  alt="Airplane Wing" 
                  className="w-full h-auto"
                />
              </div>
            </div>

            {/* Mini Map Pin Decor */}
            <div className="absolute top-1/2 -left-4 hidden md:block">
              <div className="w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center text-blue-600">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-ping" />
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default WhyKlarSection;