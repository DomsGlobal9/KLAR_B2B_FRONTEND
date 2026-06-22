import React from 'react';
import { Outlet } from 'react-router-dom';
import ServiceHeader from './ServiceHeader';
import Footer from '../Footer/Footer2';

const HotelLayout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <ServiceHeader />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default HotelLayout;
