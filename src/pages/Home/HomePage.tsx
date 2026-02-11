import React from "react"; 
import Dashboard from '../DashboardPage/DashboardPage';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
    const navigate = useNavigate();

    const handleFlightSearch = (params: any) => {
        sessionStorage.setItem('flightSearchParams', JSON.stringify(params));

        if (params.tripType === 'one-way') {
            navigate('/flights/oneway');
        } else if (params.tripType === 'multi-city') {
            navigate('/flights/multicity');
        } else {
            navigate('/flights/return');
        }
    };

    return <Dashboard onLogout={() => navigate('/login')} onFlightSearch={handleFlightSearch} />;
};

export default HomePage;
