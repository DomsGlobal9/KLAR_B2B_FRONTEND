
import klarlogo from '../../assets/images/klar_logo1.svg';

export default function Navbar() {
  return (
    <nav className="w-full h-[59.62px] flex items-center justify-between px-[60px]  bg-[#5B6B9F]">
      {/* Left Navigation */}
      <div className="flex items-center gap-8">
        <a href="#" className="text-white text-lg font-medium hover:opacity-80 transition-opacity">
          Destinations
        </a>
        <a href="#" className="text-white text-lg font-medium hover:opacity-80 transition-opacity">
          Experiences
        </a>
      </div>

      {/* Center Logo */}
      <div className="flex items-center">
        <img src={klarlogo} alt="Klar Travel" className="h-12"/>
      </div>

      <div className="flex items-center gap-8">
        <a href="#" className="text-white text-lg font-medium hover:opacity-80 transition-opacity">
          Contact Us
        </a>
        <a href="#" className="text-white text-lg font-medium hover:opacity-80 transition-opacity">
          About Us
        </a>
        <a href="#" className="text-white text-lg font-medium hover:opacity-80 transition-opacity">
          Login
        </a>
      </div>
    </nav>
  );
}
