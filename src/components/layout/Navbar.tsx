import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    return (
        <nav className="bg-white shadow p-4 flex justify-between items-center">
            <div className="font-bold text-xl cursor-pointer" onClick={() => navigate('/')}>Klar3</div>
            <div className="flex gap-4">
                <button onClick={() => navigate('/')}>Home</button>
                <button onClick={() => navigate('/visa')}>Visa</button>
            </div>
        </nav>
    );
};

export default Navbar;
