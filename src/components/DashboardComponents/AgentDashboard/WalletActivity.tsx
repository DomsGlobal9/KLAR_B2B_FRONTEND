import React, { useEffect, useState, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { fetchTransactionHistory } from '../../../features/wallet/walletSlice';
import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatDate } from '../../../utils/date.utils';

const WalletActivity: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [filterType, setFilterType] = useState('ALL');

  const { transactions, loading } = useAppSelector((state) => ({
    transactions: state.wallet.transactions, // Don't slice here yet
    loading: state.wallet.loading,
  }));

  useEffect(() => {
    dispatch(fetchTransactionHistory(50));
  }, [dispatch]);

  const displayedTransactions = useMemo(() => {
    return transactions.filter(tx => {
      if (filterType === 'TJ') return tx.description?.includes('TJ') || tx.referenceId?.includes('TJ') || tx.description?.includes('TripJack');
      if (filterType === 'RG') return tx.description?.includes('RG') || tx.referenceId?.includes('RG') || tx.description?.includes('RateGain');
      return true;
    }).slice(0, 3);
  }, [transactions, filterType]);

  return (
    <div className="bg-white rounded-[2rem] shadow-sm p-8 border border-gray-50 h-full flex flex-col">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-xl font-bold text-gray-900">Wallet Activity</h2>
        <div className="flex items-center gap-4">
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
            className="text-xs bg-gray-50 text-gray-700 border border-gray-200 rounded-lg px-2 py-1 outline-none font-medium cursor-pointer hover:bg-gray-100 transition-colors"
          >
            <option value="ALL">All</option>
            <option value="TJ">TripJack (TJ)</option>
            <option value="RG">RateGain (RG)</option>
          </select>
          <button
            onClick={() => navigate('/b2b/wallet')}
            className="text-[#6B7280] text-sm font-bold hover:text-gray-900 transition-colors"
          >
            See all
          </button>
        </div>
      </div>

      <div className="flex-1">
        {loading && displayedTransactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500 font-medium">Loading transactions...</p>
        </div>
      ) : displayedTransactions.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-400 font-medium">No recent transactions</p>
        </div>
      ) : (
        <div className="space-y-6">
          {displayedTransactions.map((tx) => {
            const isCredit = tx.direction === 'CREDIT';
            const Icon = isCredit ? ArrowDownLeft : ArrowUpRight;

            return (
              <div key={tx._id} className="flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 ${
                      isCredit ? 'bg-green-50' : 'bg-red-50'
                    }`}
                  >
                    <Icon size={20} className={isCredit ? 'text-green-500' : 'text-red-500'} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-[15px]">
                      {tx.description || tx.type}
                    </p>
                    <p className="text-xs text-gray-400 font-light mt-0.5">
                      {formatDate(tx.createdAt)}
                    </p>
                  </div>
                </div>

                <div
                  className={`font-black text-base whitespace-nowrap ${
                    isCredit ? 'text-green-600' : 'text-gray-900'
                  }`}
                >
                  {isCredit ? '+ ' : '- '}₹ {Math.abs(tx.amount).toLocaleString('en-IN')}
                </div>
              </div>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
};

export default WalletActivity;
