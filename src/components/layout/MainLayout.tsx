import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar/Navbar';

const MainLayout = () => {
    return (
        <div className="min-h-screen flex flex-col font-sans">
            <Navbar />
            <div className="flex-grow">
                <Outlet />
            </div>
        </div>
    );
};

export default MainLayout;
