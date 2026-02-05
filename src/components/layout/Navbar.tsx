import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    return (
        <nav className="bg-white shadow p-4 flex justify-between items-center">
            <div className="cursor-pointer" onClick={() => navigate('/')}>
                <img src="/images/logo.png" alt="Klar Travels" className="h-8 w-auto" />
            </div>
            <div className="flex gap-4">
                <button onClick={() => navigate('/')}>Home</button>
                <button onClick={() => navigate('/visa')}>Visa</button>
            </div>
        </nav>
    );
};

export default Navbar;
