import React from 'react';
import Navbar from '../../../components/MobileResponsive/DashboardPage/Navbar';
import Hero from '../Pages/DashboardPage/Hero';
import Services from '../Pages/DashboardPage/Services';
// import Navbar from '../components/Navbar/Navbar';
// import Hero from '../components/Hero/Hero';
// import Services from '../components/Services/Services';

const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <Services />
      </main>
    </div>
  );
};

export default HomePage;