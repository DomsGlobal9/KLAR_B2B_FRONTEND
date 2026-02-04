import ReturnFlight from '../../features/flights/components/ReturnFlight';
import OneWayFlight from '../../features/flights/components/OneWayFlight';
import MultiCityFlight from '../../features/flights/components/MultiCityFlight';
import { useNavigate, useLocation } from 'react-router-dom';

const SearchResultsPage = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const searchParams = JSON.parse(sessionStorage.getItem('flightSearchParams') || '{}');

    const handleBookNow = () => {
        navigate('/booking/traveller-info');
    };

    const handleBack = () => {
        navigate('/dashboard');
    };

    // Determine which flight component to show based on route
    if (location.pathname.includes('oneway')) {
        return <OneWayFlight onBack={handleBack} onBookNow={handleBookNow} />;
    } else if (location.pathname.includes('multicity')) {
        return <MultiCityFlight onBack={handleBack} onBookNow={handleBookNow} />;
    } else {
        return <ReturnFlight searchParams={searchParams} onBack={handleBack} onBookNow={handleBookNow} />;
    }
};

export default SearchResultsPage;
