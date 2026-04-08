// src/pages/AgentDashboard.tsx
import React, { useEffect, useState } from 'react';
import { Wallet, Calendar, TrendingUp, Search, Plane, FileText } from 'lucide-react';
import { walletService } from '@/api/wallet.api';
import StatCard from '@/components/DashboardComponents/AgentDashboard/StatCard';
import QuickActionButton from '@/components/DashboardComponents/AgentDashboard/QuickActionButton';
import RecentBookings from '@/components/DashboardComponents/AgentDashboard/RecentBookings';
import WalletActivity from '@/components/DashboardComponents/AgentDashboard/WalletActivity';
import MarkupSection from '@/components/DashboardComponents/AgentDashboard/MarkupSection';



import { useNavigate } from 'react-router-dom';

interface DashboardStats {
  walletBalance: number;
  todaysBookings: number;
  monthlyRevenue: number;
  pendingActions: number;
}

const AgentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    walletBalance: 0,
    todaysBookings: 0,
    monthlyRevenue: 0,
    pendingActions: 0,
  });

  const [loading, setLoading] = useState(true);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      // Fetch real wallet balance from MongoDB via auth-service
      const wallet = await walletService.getWallet();
      setStats(prev => ({
        ...prev,
        walletBalance: wallet.balance ?? 0,
      }));
    } catch (error) {
      console.error("Failed to fetch wallet balance:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen text-lg">Loading Dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome back</h1>
            <p className="text-gray-600 mt-1">Here's what's happening with your business today</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            icon={<Wallet className="w-6 h-6" />}
            title="Wallet Balance"
            value={`₹${stats.walletBalance.toLocaleString('en-IN')}`}
            subtitle="Available"
            color="green"
            onClick={() => navigate('/wallet')}
          />
          <StatCard 
            icon={<Calendar className="w-6 h-6" />}
            title="Today's Bookings"
            value={stats.todaysBookings}
            subtitle="+4 from yesterday"
            color="blue"
          />
          <StatCard 
            icon={<TrendingUp className="w-6 h-6" />}
            title="Monthly Revenue"
            value={`₹${(stats.monthlyRevenue / 100000).toFixed(1)}L`}
            subtitle="84% to target"
            color="emerald"
          />
          {/* <StatCard 
            icon={<Clock className="w-6 h-6" />}
            title="Pending Actions"
            value={stats.pendingActions}
            subtitle="Requires attention"
            color="amber"
          /> */}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <QuickActionButton icon={<Wallet/>} label="Add Money" href="/wallet/topup" color="primary" />
            <QuickActionButton icon={<Search/>} label="Search Hotels" href="/hotels/search" />
            <QuickActionButton icon={<Plane/>} label="Book Flights" href="/flights/search" color="blue" />
            <QuickActionButton icon={<FileText/>} label="View Bookings" href="/bookings" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <RecentBookings />
          <WalletActivity />
        </div>

        <div className="mt-8">
          <MarkupSection />
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;