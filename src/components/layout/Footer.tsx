// import { Link } from 'react-router-dom';
// import { ROUTES } from '../../routes/routes.config';

// const Footer = () => {
//   return (
//     <footer className="bg-[#0F1333] text-white pt-16 pb-8">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         {/* Main Footer Grid */}
//         <div className="grid grid-cols-1 md:grid-cols-5 gap-12 mb-12">
//           {/* Brand Column */}
//           <div className="col-span-1">
//             <div className="mb-4">
//               <img 
//                 src="/images/WhiteLogo.png" 
//                 alt="Klar Travel" 
//                 className="h-10 w-auto"
//               />
//             </div>
//             <p 
//               className="text-base mb-6 text-white/80 leading-relaxed"
//               style={{
//                 fontFamily: "'Inter', sans-serif",
//                 lineHeight: '1.6'
//               }}
//             >
//               Your gateway to extraordinary travel experiences around the world.
//             </p>
//             <div className="flex gap-3">
//               <div className="w-2 h-2 rounded-full bg-white/40"></div>
//               <div className="w-2 h-2 rounded-full bg-white/40"></div>
//               <div className="w-2 h-2 rounded-full bg-white/40"></div>
//             </div>
//           </div>

//           {/* Company Column */}
//           <div className="col-span-1">
//             <h3 
//               className="text-sm font-semibold uppercase tracking-wider mb-5 text-white/70"
//               style={{
//                 fontFamily: "'Inter', sans-serif",
//                 fontWeight: 600,
//                 letterSpacing: '1px'
//               }}
//             >
//               Company
//             </h3>
//             <ul className="space-y-4">
//               <li><a href="#" className="text-base text-white/80 hover:text-[#D4AF37] transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>About Us</a></li>
//               <li><a href="#" className="text-base text-white/80 hover:text-[#D4AF37] transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>Careers</a></li>
//               <li><a href="#" className="text-base text-white/80 hover:text-[#D4AF37] transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>Press</a></li>
//               <li><a href="#" className="text-base text-white/80 hover:text-[#D4AF37] transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>Blog</a></li>
//             </ul>
//           </div>

//           {/* Support Column */}
//           <div className="col-span-1">
//             <h3 
//               className="text-sm font-semibold uppercase tracking-wider mb-5 text-white/70"
//               style={{
//                 fontFamily: "'Inter', sans-serif",
//                 fontWeight: 600,
//                 letterSpacing: '1px'
//               }}
//             >
//               Support
//             </h3>
//             <ul className="space-y-4">
//               <li><a href="#" className="text-base text-white/80 hover:text-[#D4AF37] transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>Help Center</a></li>
//               <li><a href="#" className="text-base text-white/80 hover:text-[#D4AF37] transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>Safety</a></li>
//               <li><a href="#" className="text-base text-white/80 hover:text-[#D4AF37] transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>Cancellation</a></li>
//               <li><a href="/contact-us" className="text-base text-white/80 hover:text-[#D4AF37] transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>Contact Us</a></li>
//             </ul>
//           </div>

//           {/* Explore Column */}
//           <div className="col-span-1">
//             <h3 
//               className="text-sm font-semibold uppercase tracking-wider mb-5 text-white/70"
//               style={{
//                 fontFamily: "'Inter', sans-serif",
//                 fontWeight: 600,
//                 letterSpacing: '1px'
//               }}
//             >
//               Explore
//             </h3>
//             <ul className="space-y-4">
//               <li><a href="#" className="text-base text-white/80 hover:text-[#D4AF37] transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>Destination</a></li>
//               <li><a href="#" className="text-base text-white/80 hover:text-[#D4AF37] transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>Gift Cards</a></li>
//               <li><a href="#" className="text-base text-white/80 hover:text-[#D4AF37] transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>Luxury Hotels</a></li>
//               <li><a href="#" className="text-base text-white/80 hover:text-[#D4AF37] transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>Travel Guides</a></li>
//             </ul>
//           </div>

//           {/* Empty column for spacing */}
//           <div className="col-span-1"></div>
//         </div>

//         {/* Bottom Bar */}
//         <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
//           <p 
//             className="text-sm text-white/60"
//             style={{
//               fontFamily: "'Inter', sans-serif"
//             }}
//           >
//             © {new Date().getFullYear()} Klar Travels. All rights reserved.
//           </p>

//           <div className="flex flex-wrap items-center gap-8 text-sm">
//             <a href="#" className="text-white/60 hover:text-[#D4AF37] transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>Privacy Policy</a>
//             <a href="#" className="text-white/60 hover:text-[#D4AF37] transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>Terms of Service</a>
//             <a href="#" className="text-white/60 hover:text-[#D4AF37] transition-colors" style={{ fontFamily: "'Inter', sans-serif" }}>Cookie Policy</a>
//           </div>
//         </div>
//       </div>
//     </footer>
//   );
// };

// export default Footer;


import Footer2 from "./Footer2";
import FooterInfo from "./FooterInfo";
import FooterLinks from "./FooterLinks";

const Footer = () => {
  return (
    <footer className="bg-[#f5f5f5] text-[#444]">
      <FooterLinks />
      <FooterInfo />
      <Footer2/>
    </footer>
  );
};

export default Footer;