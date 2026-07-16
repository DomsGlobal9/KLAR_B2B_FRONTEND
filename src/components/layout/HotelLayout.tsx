import React from 'react';
import { Outlet } from 'react-router-dom';
import MainNavbar from './Navbar/MainNavbar';
import Footer from '../Footer/Footer2';

const HotelLayout = () => {
  return (
    <div className="flex flex-col min-h-screen pt-16 pb-24 md:pb-0">
      <MainNavbar activeService="hotels" />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default HotelLayout;
