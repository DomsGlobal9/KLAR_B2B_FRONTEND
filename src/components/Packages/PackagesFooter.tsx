const PackagesFooter = () => {
    return (
        <footer className="w-full bg-[#0B0B33] pt-20 pb-10">
            <div
                className="max-w-[1400px] mx-auto px-6"
            >
                <div className="flex flex-col items-center">
                    {/* Top border/line if needed, but the image shows a solid block */}
                    <div className="w-full h-[1px] bg-white/10 mb-8" />

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-12 w-full text-white/60 text-sm">
                        <div className="space-y-4">
                            <h3 className="text-white font-bold text-lg mb-4">klar</h3>
                            <p>Your premium B2B travel partner for flights, hotels, and holiday packages.</p>
                        </div>
                        <div>
                            <h4 className="text-white font-semibold mb-4 text-xs uppercase tracking-wider">Services</h4>
                            <ul className="space-y-2">
                                <li><a href="#" className="hover:text-white transition-colors">Flights</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Hotels</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Holiday Packages</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Visa Services</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-white font-semibold mb-4 text-xs uppercase tracking-wider">Company</h4>
                            <ul className="space-y-2">
                                <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Terms & Conditions</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-white font-semibold mb-4 text-xs uppercase tracking-wider">Support</h4>
                            <ul className="space-y-2">
                                <li><a href="#" className="hover:text-white transition-colors">24/7 Helpline</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                                <li><a href="#" className="hover:text-white transition-colors">Booking Guide</a></li>
                            </ul>
                        </div>
                    </div>

                    <div className="w-full h-[1px] bg-white/10 mt-12 mb-8" />

                    <div className="flex justify-between items-center w-full text-white/40 text-xs">
                        <p>© 2026 Klar B2B Travel. All rights reserved.</p>
                        <div className="flex gap-6">
                            <a href="#" className="hover:text-white transition-colors">Facebook</a>
                            <a href="#" className="hover:text-white transition-colors">Instagram</a>
                            <a href="#" className="hover:text-white transition-colors">Twitter</a>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default PackagesFooter;
