import React from 'react';
import Navbar from '../../../components/MobileResponsive/DashboardPage/Navbar';
import Hero from './Hero';


const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Hero />
      </main>
    </div>
  );
};

export default HomePage;