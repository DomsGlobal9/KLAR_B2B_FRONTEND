// import { Box, Container, Grid, Typography } from "@mui/material";
// import { Link } from "react-router-dom";

// const Section = ({ title, links }: { title: string; links: string[] }) => (
//   <Box className="mb-6">
//     <Typography className="text-[13px] font-bold text-[#1a1a1a] mb-2">
//       {title}
//     </Typography>
//     <Box className="flex flex-wrap gap-x-2 gap-y-1 text-[12px] text-[#555] leading-5">
//       {links.map((link, index) => (
//         <Link
//           key={index}
//           to="/login"
//           underline="hover"
//           className="hover:text-black"
//         >
//           {link}
//           {index !== links.length - 1 && ","}
//         </Link>
//       ))}
//     </Box>
//   </Box>
// );

// const KlarTravelsFooterSection = () => {
//   return (
//     <Box className="bg-[#f2f2f2] py-8">
//       <Container maxWidth="xl">
//         <Grid container spacing={4}>
//           <Grid item xs={12}>
//             <Typography className="text-[14px] font-bold text-[#1a1a1a] mb-2">
//               KLAR TRAVELS
//             </Typography>
//             <Box className="text-[12px] text-[#555] flex flex-wrap gap-x-2 gap-y-1">
//               {[
//                 "Customer Support",
//                 "B2B Login",
//                 "Payment Security",
//                 "Privacy Policy",
//                 "Cookie Policy",
//                 "User Agreement",
//                 "Terms of Service",
//                 "Franchise Offices",
//                 "Make A Payment",
//                 "Work From Home",
//                 "Escalation Channel",
//                 "Report Security Issues",
//               ].map((item, i, arr) => (
//                 <Link key={i} to="/login" underline="hover">
//                   {item}
//                   {i !== arr.length - 1 && ","}
//                 </Link>
//               ))}
//             </Box>
//           </Grid>

//           <Grid item xs={12}>
//             <Section
//               title="QUICK LINKS"
//               links={[
//                 "Delhi Chennai Flights",
//                 "Delhi Mumbai Flights",
//                 "Delhi Goa Flights",
//                 "Chennai Mumbai Flights",
//                 "Mumbai Hyderabad Flights",
//                 "Kolkata to Rupsi Flights",
//                 "Rupsi to Guwahati Flights",
//                 "Pasighat to Guwahati Flights",
//                 "Delhi to Khajuraho Flights",
//                 "Cochin to Agatti Island Flights",
//                 "Hotels in Delhi",
//                 "Hotels in Mumbai",
//                 "Hotels in Goa",
//                 "Hotels in Jaipur",
//                 "Hotels in Ooty",
//                 "Hotels in Udaipur",
//                 "Hotels in Puri",
//                 "Hotels in North Goa",
//                 "Hotels in Rishikesh",
//                 "Honeymoon Packages",
//                 "Kerala Packages",
//                 "Kashmir Packages",
//                 "Ladakh Packages",
//                 "Goa Packages",
//                 "Thailand Packages",
//                 "Sri Lanka Visa",
//                 "Thailand Visa",
//                 "Explore Goa",
//                 "Explore Manali",
//                 "Explore Shimla",
//                 "Explore Jaipur",
//                 "Explore Srinagar",
//               ]}
//             />
//           </Grid>

//           <Grid item xs={12}>
//             <Section
//               title="ABOUT THE SITE"
//               links={[
//                 "Customer Support",
//                 "Payment Security",
//                 "Privacy Policy",
//                 "Cookie Policy",
//                 "User Agreement",
//                 "Terms of Service",
//                 "Franchise Offices",
//                 "Make A Payment",
//                 "Work From Home",
//                 "Escalation Channel",
//                 "Report Security Issues",
//               ]}
//             />
//           </Grid>

//           <Grid item xs={12}>
//             <Section
//               title="IMPORTANT LINKS"
//               links={[
//                 "Cheap Flights",
//                 "Flight Status",
//                 "Kumbh Mela",
//                 "Domestic Airlines",
//                 "International Airlines",
//                 "Indigo",
//                 "Spicejet",
//                 "Air Asia",
//                 "Air India",
//                 "Indian Railways",
//                 "Trip Ideas",
//                 "Beaches",
//                 "Honeymoon Destinations",
//                 "Romantic Destinations",
//                 "Popular Destinations",
//                 "Resorts In Udaipur",
//                 "Resorts In Munnar",
//                 "Villas In Lonavala",
//                 "Hotels in Thailand",
//                 "Villas In Goa",
//                 "Domestic Flight Offers",
//                 "International Flight Offers",
//                 "UAE Flight Offers",
//                 "USA",
//                 "UAE",
//                 "Saudi Arabia",
//                 "UK",
//                 "Oman",
//               ]}
//             />
//           </Grid>

//           <Grid item xs={12}>
//             <Section
//               title="CORPORATE TRAVEL"
//               links={[
//                 "Business Travel",
//                 "Corporate Travel",
//                 "Corporate Travel Management",
//                 "Corporate Travel Solution",
//                 "Corporate Hotel Booking",
//                 "Corporate Flight Booking",
//                 "Expense Management",
//                 "Corporate Expense Management",
//                 "GST on Hotel Rooms",
//                 "GST on Flight Tickets",
//                 "Business Travel for SME",
//                 "GST Invoice for International flights",
//               ]}
//             />
//           </Grid>

//           <Grid item xs={12}>
//             <Section
//               title="PRODUCT OFFERING"
//               links={[
//                 "Flights",
//                 "International Flights",
//                 "Charter Flights",
//                 "Hotels",
//                 "International Hotels",
//                 "Apply Visa Online",
//                 "Homestays and Villas",
//                 "Activities",
//                 "Holidays in India",
//                 "International Holidays",
//                 "Book Hotels From UAE",
//                 "Book Online Cabs",
//                 "Book Bus Tickets",
//                 "Book Train Tickets",
//                 "Cheap Tickets to India",
//                 "Book Flights From US",
//                 "Book Flights From UAE",
//                 "Trip Planner",
//                 "Forex Card",
//                 "Buy Foreign Currency",
//                 "Travel Insurance",
//                 "Gift Cards",
//                 "Wedding Gift",
//                 "Anniversary Gift",
//                 "Birthday Gift",
//                 "Diwali Gift",
//                 "Valentines Gift",
//                 "Farewell Gift",
//                 "Christmas Gift",
//                 "New Year Gift",
//                 "Trip Ideas",
//                 "Travel Blog",
//                 "PNR Status",
//                 "Klar Travels Advertising Solutions",
//                 "One Way Cab",
//                 "Travel Credit Card",
//               ]}
//             />
//           </Grid>

//           <Grid item xs={12}>
//             <Section
//               title="TOP HOTELS IN INDIA"
//               links={[
//                 "Flights",
//                 "International Flights",
//                 "Charter Flights",
//                 "Hotels",
//                 "International Hotels",
//                 "Apply Visa Online",
//                 "Homestays and Villas",
//                 "Activities",
//                 "Holidays in India",
//                 "International Holidays",
//                 "Book Hotels From UAE",
//                 "Book Online Cabs",
//                 "Book Bus Tickets",
//                 "Book Train Tickets",
//                 "Cheap Tickets to India",
//                 "Book Flights From US",
//                 "Book Flights From UAE",
//                 "Trip Planner",
//                 "Forex Card",
//                 "Buy Foreign Currency",
//                 "Travel Insurance",
//                 "Gift Cards",
//                 "Wedding Gift",
//                 "Anniversary Gift",
//                 "Birthday Gift",
//                 "Diwali Gift",
//                 "Valentines Gift",
//                 "Farewell Gift",
//                 "Christmas Gift",
//                 "New Year Gift",
//                 "Trip Ideas",
//                 "Travel Blog",
//                 "PNR Status",
//                 "Klar Travels Advertising Solutions",
//                 "One Way Cab",
//                 "Travel Credit Card",
//               ]}
//             />
//           </Grid>

//           <Grid item xs={12}>
//             <Section
//               title="TOP INTERNATIONAL HOTELS"
//               links={[
//                 "Flights",
//                 "International Flights",
//                 "Charter Flights",
//                 "Hotels",
//                 "International Hotels",
//                 "Apply Visa Online",
//                 "Homestays and Villas",
//                 "Activities",
//                 "Holidays in India",
//                 "International Holidays",
//                 "Book Hotels From UAE",
//                 "Book Online Cabs",
//                 "Book Bus Tickets",
//                 "Book Train Tickets",
//                 "Cheap Tickets to India",
//                 "Book Flights From US",
//                 "Book Flights From UAE",
//                 "Trip Planner",
//                 "Forex Card",
//                 "Buy Foreign Currency",
//                 "Travel Insurance",
//                 "Gift Cards",
//                 "Wedding Gift",
//                 "Anniversary Gift",
//                 "Birthday Gift",
//                 "Diwali Gift",
//                 "Valentines Gift",
//                 "Farewell Gift",
//                 "Christmas Gift",
//                 "New Year Gift",
//                 "Trip Ideas",
//                 "Travel Blog",
//                 "PNR Status",
//                 "Klar Travels Advertising Solutions",
//                 "One Way Cab",
//                 "Travel Credit Card",
//               ]}
//             />
//           </Grid>

//           <Grid item xs={12}>
//             <Section
//               title="VISA OFFERINGS"
//               links={[
//                 "Australia Visa",
//                 "Austria Visa",
//                 "Azerbaijan Visa",
//                 "Bangladesh Visa",
//                 "Bahrain Visa",
//                 "Cambodia Visa",
//                 "China Visa",
//                 "Czech Republic Visa",
//                 "Dubai - UAE Visa",
//                 "Egypt Visa",
//                 "Finland Visa",
//                 "France Visa",
//                 "Georgia Visa",
//                 "Germany Visa",
//                 "Greece Visa",
//                 "Hong Kong Visa",
//                 "Iceland Visa",
//                 "Indonesia Visa",
//                 "Ireland Visa",
//                 "Italy Visa",
//                 "Japan Visa",
//                 "Kenya Visa",
//                 "Malaysia Visa",
//                 "Morocco Visa",
//                 "Netherlands Visa",
//                 "New Zealand Visa",
//                 "Norway Visa",
//                 "Portugal Visa",
//                 "Qatar Visa",
//                 "Russia Visa",
//                 "Singapore Visa",
//                 "South Africa Visa",
//                 "South Korea Visa",
//                 "Spain Visa",
//                 "Sri Lanka Visa",
//                 "Sweden visa",
//                 "Switzerland visa",
//                 "Thailand visa",
//                 "United Kingdom - UK visa",
//                 "Uzbekistan visa",
//                 "Vietnam visa",
//                 "Mongolia visa",
//                 "Zambia visa"
//               ]}
//             />
//           </Grid>

//           <Grid item xs={12}>
//             <Section
//               title="BOOK HOTELS IN INDIA FROM TOP SESTINATIONS"
//               links={[
//                 "Hotels in Udaipur",
//                 "Hotels in Gurgaon",
//                 "Hotels in Mumbai",
//                 "Hotels in Bangalore",
//                 "Hotels in Rishikesh",
//                 "Hotels in Agra",
//                 "Hotels in Chennai",
//                 "Hotels in Kasauli",
//                 "Hotels in Kolkata",
//                 "Hotels in Pune",
//                 "Hotels in Manali",
//                 "Hotels in Lonavala",
//                 "Hotels in Shimla",
//                 "Hotels in Munnar",
//                 "Hotels in Ayodhya",
//                 "Hotels in Gulmarg",
//                 "Hotels in Leh",
//                 "Hotels in Hyderabad"
//               ]}
//             />
//           </Grid>

//         </Grid>
//       </Container>
//     </Box>
//   );
// };

// export default KlarTravelsFooterSection;






















// import { Box, Container, Grid, Typography } from "@mui/material";
// import { Link } from "react-router-dom";

// // Standardizing link structure for cleaner code
// interface FooterLink {
//   label: string;
//   path: string;
// }

// const Section = ({ title, links }: { title: string; links: FooterLink[] }) => (
//   <Box className="mb-6">
//     <Typography className="text-[13px] font-bold text-[#1a1a1a] mb-2">
//       {title}
//     </Typography>
//     <Box className="flex flex-wrap gap-x-2 gap-y-1 text-[12px] text-[#555] leading-5">
//       {links.map((link, index) => (
//         <Box key={index} component="span">
//           <Link
//             to={link.path}
//             className="hover:text-black hover:underline decoration-[#555]"
//           >
//             {link.label}
//           </Link>
//           {index !== links.length - 1 && <span>,</span>}
//         </Box>
//       ))}
//     </Box>
//   </Box>
// );

// const KlarTravelsFooterSection = () => {
//   // Helper to convert arrays to objects with paths
//   const mapLinks = (arr: string[], base: string): FooterLink[] =>
//     arr.map((item) => ({
//       label: item,
//       path: `/${base}/${item.toLowerCase().replace(/ /g, "-")}`,
//     }));

//   return (
//     <Box className="bg-[#f2f2f2] py-8 border-t border-[#ddd]">
//       <Container maxWidth="xl">
//         <Grid container spacing={{ xs: 2, md: 4 }}>
//           {/* Main Brand Section */}
//           <Grid item xs={12}>
//             <Typography className="text-[14px] font-bold text-[#1a1a1a] mb-2">
//               KLAR TRAVELS
//             </Typography>
//             <Box className="text-[12px] text-[#555] flex flex-wrap gap-x-2 gap-y-1">
//               {[
//                 "Customer Support", "B2B Login", "Payment Security", "Privacy Policy",
//                 "Cookie Policy", "User Agreement", "Terms of Service", "Franchise Offices",
//                 "Make A Payment", "Work From Home", "Escalation Channel", "Report Security Issues"
//               ].map((item, i, arr) => (
//                 <Box key={i} component="span">
//                   <Link to={`/info/${item.toLowerCase().replace(/ /g, "-")}`} className="hover:underline">
//                     {item}
//                   </Link>
//                   {i !== arr.length - 1 && <span>,</span>}
//                 </Box>
//               ))}
//             </Box>
//           </Grid>

//           {/* Quick Links Section */}
//           <Grid item xs={12}>
//             <Section
//               title="QUICK LINKS"
//               links={mapLinks([
//                 "Delhi Chennai Flights", "Delhi Mumbai Flights", "Delhi Goa Flights", "Chennai Mumbai Flights",
//                 "Mumbai Hyderabad Flights", "Kolkata to Rupsi Flights", "Rupsi to Guwahati Flights",
//                 "Pasighat to Guwahati Flights", "Delhi to Khajuraho Flights", "Cochin to Agatti Island Flights",
//                 "Hotels in Delhi", "Hotels in Mumbai", "Hotels in Goa", "Hotels in Jaipur", "Hotels in Ooty",
//                 "Hotels in Udaipur", "Hotels in Puri", "Hotels in North Goa", "Hotels in Rishikesh",
//                 "Honeymoon Packages", "Kerala Packages", "Kashmir Packages", "Ladakh Packages", "Goa Packages",
//                 "Thailand Packages", "Sri Lanka Visa", "Thailand Visa", "Explore Goa", "Explore Manali",
//                 "Explore Shimla", "Explore Jaipur", "Explore Srinagar"
//               ], "explore")}
//             />
//           </Grid>

//           {/* About Site Section */}
//           <Grid item xs={12}>
//             <Section
//               title="ABOUT THE SITE"
//               links={mapLinks([
//                 "Customer Support", "Payment Security", "Privacy Policy", "Cookie Policy",
//                 "User Agreement", "Terms of Service", "Franchise Offices", "Make A Payment",
//                 "Work From Home", "Escalation Channel", "Report Security Issues"
//               ], "about")}
//             />
//           </Grid>

//           {/* Important Links */}
//           <Grid item xs={12}>
//             <Section
//               title="IMPORTANT LINKS"
//               links={mapLinks([
//                 "Cheap Flights", "Flight Status", "Kumbh Mela", "Domestic Airlines", "International Airlines",
//                 "Indigo", "Spicejet", "Air Asia", "Air India", "Indian Railways", "Trip Ideas", "Beaches",
//                 "Honeymoon Destinations", "Romantic Destinations", "Popular Destinations", "Resorts In Udaipur",
//                 "Resorts In Munnar", "Villas In Lonavala", "Hotels in Thailand", "Villas In Goa", "Domestic Flight Offers",
//                 "International Flight Offers", "UAE Flight Offers", "USA", "UAE", "Saudi Arabia", "UK", "Oman"
//               ], "links")}
//             />
//           </Grid>

//           {/* Corporate Travel */}
//           <Grid item xs={12}>
//             <Section
//               title="CORPORATE TRAVEL"
//               links={mapLinks([
//                 "Business Travel", "Corporate Travel", "Corporate Travel Management", "Corporate Travel Solution",
//                 "Corporate Hotel Booking", "Corporate Flight Booking", "Expense Management", "Corporate Expense Management",
//                 "GST on Hotel Rooms", "GST on Flight Tickets", "Business Travel for SME", "GST Invoice for International flights"
//               ], "corporate")}
//             />
//           </Grid>

//           {/* Product Offering */}
//           <Grid item xs={12}>
//             <Section
//               title="PRODUCT OFFERING"
//               links={mapLinks([
//                 "Flights", "International Flights", "Charter Flights", "Hotels", "International Hotels",
//                 "Apply Visa Online", "Homestays and Villas", "Activities", "Holidays in India", "International Holidays",
//                 "Book Hotels From UAE", "Book Online Cabs", "Book Bus Tickets", "Book Train Tickets", "Cheap Tickets to India",
//                 "Book Flights From US", "Book Flights From UAE", "Trip Planner", "Forex Card", "Buy Foreign Currency",
//                 "Travel Insurance", "Gift Cards", "Wedding Gift", "Anniversary Gift", "Birthday Gift", "Diwali Gift",
//                 "Valentines Gift", "Farewell Gift", "Christmas Gift", "New Year Gift", "Trip Ideas", "Travel Blog",
//                 "PNR Status", "Klar Travels Advertising Solutions", "One Way Cab", "Travel Credit Card"
//               ], "products")}
//             />
//           </Grid>

//           {/* Top Hotels India */}
//           <Grid item xs={12}>
//             <Section
//               title="TOP HOTELS IN INDIA"
//               links={mapLinks([
//                 "Flights", "International Flights", "Charter Flights", "Hotels", "International Hotels",
//                 "Apply Visa Online", "Homestays and Villas", "Activities", "Holidays in India", "International Holidays",
//                 "Book Hotels From UAE", "Book Online Cabs", "Book Bus Tickets", "Book Train Tickets", "Cheap Tickets to India",
//                 "Book Flights From US", "Book Flights From UAE", "Trip Planner", "Forex Card", "Buy Foreign Currency",
//                 "Travel Insurance", "Gift Cards", "Wedding Gift", "Anniversary Gift", "Birthday Gift", "Diwali Gift",
//                 "Valentines Gift", "Farewell Gift", "Christmas Gift", "New Year Gift", "Trip Ideas", "Travel Blog",
//                 "PNR Status", "Klar Travels Advertising Solutions", "One Way Cab", "Travel Credit Card"
//               ], "hotels-india")}
//             />
//           </Grid>

//           {/* Top International Hotels */}
//           <Grid item xs={12}>
//             <Section
//               title="TOP INTERNATIONAL HOTELS"
//               links={mapLinks([
//                 "Flights", "International Flights", "Charter Flights", "Hotels", "International Hotels",
//                 "Apply Visa Online", "Homestays and Villas", "Activities", "Holidays in India", "International Holidays",
//                 "Book Hotels From UAE", "Book Online Cabs", "Book Bus Tickets", "Book Train Tickets", "Cheap Tickets to India",
//                 "Book Flights From US", "Book Flights From UAE", "Trip Planner", "Forex Card", "Buy Foreign Currency",
//                 "Travel Insurance", "Gift Cards", "Wedding Gift", "Anniversary Gift", "Birthday Gift", "Diwali Gift",
//                 "Valentines Gift", "Farewell Gift", "Christmas Gift", "New Year Gift", "Trip Ideas", "Travel Blog",
//                 "PNR Status", "Klar Travels Advertising Solutions", "One Way Cab", "Travel Credit Card"
//               ], "hotels-international")}
//             />
//           </Grid>

//           {/* Visa Offerings */}
//           <Grid item xs={12}>
//             <Section
//               title="VISA OFFERINGS"
//               links={mapLinks([
//                 "Australia Visa", "Austria Visa", "Azerbaijan Visa", "Bangladesh Visa", "Bahrain Visa", "Cambodia Visa",
//                 "China Visa", "Czech Republic Visa", "Dubai - UAE Visa", "Egypt Visa", "Finland Visa", "France Visa",
//                 "Georgia Visa", "Germany Visa", "Greece Visa", "Hong Kong Visa", "Iceland Visa", "Indonesia Visa",
//                 "Ireland Visa", "Italy Visa", "Japan Visa", "Kenya Visa", "Malaysia Visa", "Morocco Visa", "Netherlands Visa",
//                 "New Zealand Visa", "Norway Visa", "Portugal Visa", "Qatar Visa", "Russia Visa", "Singapore Visa",
//                 "South Africa Visa", "South Korea Visa", "Spain Visa", "Sri Lanka Visa", "Sweden visa", "Switzerland visa",
//                 "Thailand visa", "United Kingdom - UK visa", "Uzbekistan visa", "Vietnam visa", "Mongolia visa", "Zambia visa"
//               ], "visa")}
//             />
//           </Grid>

//           {/* Book Hotels Destinations */}
//           <Grid item xs={12}>
//             <Section
//               title="BOOK HOTELS IN INDIA FROM TOP DESTINATIONS"
//               links={mapLinks([
//                 "Hotels in Udaipur", "Hotels in Gurgaon", "Hotels in Mumbai", "Hotels in Bangalore", "Hotels in Rishikesh",
//                 "Hotels in Agra", "Hotels in Chennai", "Hotels in Kasauli", "Hotels in Kolkata", "Hotels in Pune",
//                 "Hotels in Manali", "Hotels in Lonavala", "Hotels in Shimla", "Hotels in Munnar", "Hotels in Ayodhya",
//                 "Hotels in Gulmarg", "Hotels in Leh", "Hotels in Hyderabad"
//               ], "hotel-destinations")}
//             />
//           </Grid>
//         </Grid>
//       </Container>
//     </Box>
//   );
// };

// export default KlarTravelsFooterSection;






































import { Box, Container, Grid, Typography } from "@mui/material";
import { Link } from "react-router-dom";

// Helper component for reusable sections
const Section = ({ title, links }: { title: string; links: string[] }) => (
  <Box className="mb-6">
    <Typography className="text-[13px] font-bold text-[#1a1a1a] mb-2 uppercase">
      {title}
    </Typography>
    <Box className="flex flex-wrap gap-x-2 gap-y-1 text-[12px] text-[#555] leading-5">
      {links.map((link, index) => (
        <Link
          key={index}
          to="/login" 
          className="hover:text-black hover:underline transition-colors"
        >
          {link}
          {index !== links.length - 1 && ","}
        </Link>
      ))}
    </Box>
  </Box>
);

const KlarTravelsFooterSection = () => {
  return (
    <Box className="bg-[#f2f2f2] py-8">
      <Container maxWidth="xl">
        <Grid container spacing={2}>
          {/* Header Section */}
          <Grid item xs={12}>
            <Typography className="text-[14px] font-bold text-[#1a1a1a] mb-2">
              KLAR TRAVELS
            </Typography>
            <Box className="text-[12px] text-[#555] flex flex-wrap gap-x-2 gap-y-1 leading-5">
              {[
                "Customer Support", "B2B Login", "Payment Security", "Privacy Policy",
                "Cookie Policy", "User Agreement", "Terms of Service", "Franchise Offices",
                "Make A Payment", "Work From Home", "Escalation Channel", "Report Security Issues",
              ].map((item, i, arr) => (
                <Link 
                  key={i} 
                  to="#" // Replace with specific paths later
                  className="hover:text-black hover:underline"
                >
                  {item}
                  {i !== arr.length - 1 && ","}
                </Link>
              ))}
            </Box>
          </Grid>

          {/* Dynamic Sections */}
          <Grid item xs={12}>
            <Section
              title="QUICK LINKS"
              links={[
                "Delhi Chennai Flights", "Delhi Mumbai Flights", "Delhi Goa Flights", "Chennai Mumbai Flights",
                "Mumbai Hyderabad Flights", "Kolkata to Rupsi Flights", "Rupsi to Guwahati Flights",
                "Pasighat to Guwahati Flights", "Delhi to Khajuraho Flights", "Cochin to Agatti Island Flights",
                "Hotels in Delhi", "Hotels in Mumbai", "Hotels in Goa", "Hotels in Jaipur", "Hotels in Ooty",
                "Hotels in Udaipur", "Hotels in Puri", "Hotels in North Goa", "Hotels in Rishikesh",
                "Honeymoon Packages", "Kerala Packages", "Kashmir Packages", "Ladakh Packages", "Goa Packages",
                "Thailand Packages", "Sri Lanka Visa", "Thailand Visa", "Explore Goa", "Explore Manali",
                "Explore Shimla", "Explore Jaipur", "Explore Srinagar",
              ]}
            />
          </Grid>

          <Grid item xs={12}>
            <Section
              title="ABOUT THE SITE"
              links={[
                "Customer Support", "Payment Security", "Privacy Policy", "Cookie Policy", "User Agreement",
                "Terms of Service", "Franchise Offices", "Make A Payment", "Work From Home", "Escalation Channel",
                "Report Security Issues",
              ]}
            />
          </Grid>

          <Grid item xs={12}>
            <Section
              title="IMPORTANT LINKS"
              links={[
                "Cheap Flights", "Flight Status", "Kumbh Mela", "Domestic Airlines", "International Airlines",
                "Indigo", "Spicejet", "Air Asia", "Air India", "Indian Railways", "Trip Ideas", "Beaches",
                "Honeymoon Destinations", "Romantic Destinations", "Popular Destinations", "Resorts In Udaipur",
                "Resorts In Munnar", "Villas In Lonavala", "Hotels in Thailand", "Villas In Goa", "Domestic Flight Offers",
                "International Flight Offers", "UAE Flight Offers", "USA", "UAE", "Saudi Arabia", "UK", "Oman",
              ]}
            />
          </Grid>

          <Grid item xs={12}>
            <Section
              title="CORPORATE TRAVEL"
              links={[
                "Business Travel", "Corporate Travel", "Corporate Travel Management", "Corporate Travel Solution",
                "Corporate Hotel Booking", "Corporate Flight Booking", "Expense Management", "Corporate Expense Management",
                "GST on Hotel Rooms", "GST on Flight Tickets", "Business Travel for SME", "GST Invoice for International flights",
              ]}
            />
          </Grid>

          <Grid item xs={12}>
            <Section
              title="PRODUCT OFFERING"
              links={[
                "Flights", "International Flights", "Charter Flights", "Hotels", "International Hotels",
                "Apply Visa Online", "Homestays and Villas", "Activities", "Holidays in India", "International Holidays",
                "Book Hotels From UAE", "Book Online Cabs", "Book Bus Tickets", "Book Train Tickets", "Cheap Tickets to India",
                "Book Flights From US", "Book Flights From UAE", "Trip Planner", "Forex Card", "Buy Foreign Currency",
                "Travel Insurance", "Gift Cards", "Wedding Gift", "Anniversary Gift", "Birthday Gift", "Diwali Gift",
                "Valentines Gift", "Farewell Gift", "Christmas Gift", "New Year Gift", "Trip Ideas", "Travel Blog",
                "PNR Status", "Klar Travels Advertising Solutions", "One Way Cab", "Travel Credit Card",
              ]}
            />
          </Grid>

          <Grid item xs={12}>
            <Section
              title="TOP HOTELS IN INDIA"
              links={[
                "Flights", "International Flights", "Charter Flights", "Hotels", "International Hotels",
                "Apply Visa Online", "Homestays and Villas", "Activities", "Holidays in India", "International Holidays",
                "Book Hotels From UAE", "Book Online Cabs", "Book Bus Tickets", "Book Train Tickets", "Cheap Tickets to India",
                "Book Flights From US", "Book Flights From UAE", "Trip Planner", "Forex Card", "Buy Foreign Currency",
                "Travel Insurance", "Gift Cards", "Wedding Gift", "Anniversary Gift", "Birthday Gift", "Diwali Gift",
                "Valentines Gift", "Farewell Gift", "Christmas Gift", "New Year Gift", "Trip Ideas", "Travel Blog",
                "PNR Status", "Klar Travels Advertising Solutions", "One Way Cab", "Travel Credit Card",
              ]}
            />
          </Grid>

          <Grid item xs={12}>
            <Section
              title="TOP INTERNATIONAL HOTELS"
              links={[
                "Flights", "International Flights", "Charter Flights", "Hotels", "International Hotels",
                "Apply Visa Online", "Homestays and Villas", "Activities", "Holidays in India", "International Holidays",
                "Book Hotels From UAE", "Book Online Cabs", "Book Bus Tickets", "Book Train Tickets", "Cheap Tickets to India",
                "Book Flights From US", "Book Flights From UAE", "Trip Planner", "Forex Card", "Buy Foreign Currency",
                "Travel Insurance", "Gift Cards", "Wedding Gift", "Anniversary Gift", "Birthday Gift", "Diwali Gift",
                "Valentines Gift", "Farewell Gift", "Christmas Gift", "New Year Gift", "Trip Ideas", "Travel Blog",
                "PNR Status", "Klar Travels Advertising Solutions", "One Way Cab", "Travel Credit Card",
              ]}
            />
          </Grid>

          <Grid item xs={12}>
            <Section
              title="VISA OFFERINGS"
              links={[
                "Australia Visa", "Austria Visa", "Azerbaijan Visa", "Bangladesh Visa", "Bahrain Visa", "Cambodia Visa",
                "China Visa", "Czech Republic Visa", "Dubai - UAE Visa", "Egypt Visa", "Finland Visa", "France Visa",
                "Georgia Visa", "Germany Visa", "Greece Visa", "Hong Kong Visa", "Iceland Visa", "Indonesia Visa",
                "Ireland Visa", "Italy Visa", "Japan Visa", "Kenya Visa", "Malaysia Visa", "Morocco Visa", "Netherlands Visa",
                "New Zealand Visa", "Norway Visa", "Portugal Visa", "Qatar Visa", "Russia Visa", "Singapore Visa",
                "South Africa Visa", "South Korea Visa", "Spain Visa", "Sri Lanka Visa", "Sweden visa", "Switzerland visa",
                "Thailand visa", "United Kingdom - UK visa", "Uzbekistan visa", "Vietnam visa", "Mongolia visa", "Zambia visa",
              ]}
            />
          </Grid>

          <Grid item xs={12}>
            <Section
              title="BOOK HOTELS IN INDIA FROM TOP SESTINATIONS"
              links={[
                "Hotels in Udaipur", "Hotels in Gurgaon", "Hotels in Mumbai", "Hotels in Bangalore", "Hotels in Rishikesh",
                "Hotels in Agra", "Hotels in Chennai", "Hotels in Kasauli", "Hotels in Kolkata", "Hotels in Pune",
                "Hotels in Manali", "Hotels in Lonavala", "Hotels in Shimla", "Hotels in Munnar", "Hotels in Ayodhya",
                "Hotels in Gulmarg", "Hotels in Leh", "Hotels in Hyderabad",
              ]}
            />
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default KlarTravelsFooterSection;