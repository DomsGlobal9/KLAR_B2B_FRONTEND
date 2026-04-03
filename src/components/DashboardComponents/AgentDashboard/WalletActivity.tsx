import React, { useEffect, useState } from 'react';
import { walletService } from '../../../api/wallet.api';
import { ArrowUp, ArrowDown, RefreshCw } from 'lucide-react';

interface Transaction {
  _id: string;
  type: string;
  description: string;
  amount: number;
  direction: 'CREDIT' | 'DEBIT';
  date: string;
}

const WalletActivity: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("trancetiions")
    // const fetchActivity = async () => {
    //   try {
    //     const res = await walletService.getWalletActivity(5);
    //     setTransactions(res.data.data?.transactions || []);
    //   } catch (err) {
    //     console.error("Failed to fetch wallet activity", err);
    //   } finally {
    //     setLoading(false);
    //   }
    // };

    // fetchActivity();
  }, []);

  const getIcon = (direction: string) => {
    return direction === 'CREDIT' ? 
      <ArrowUp className="w-4 h-4 text-green-600" /> : 
      <ArrowDown className="w-4 h-4 text-red-600" />;
  };

  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-lg font-semibold">Wallet Activity</h2>
        <a href="/wallet" className="text-red-600 text-sm hover:underline">See all</a>
      </div>

      {loading ? (
        <p className="text-gray-500 py-8 text-center">Loading transactions...</p>
      ) : (
        <div className="space-y-4">
          {transactions.map((tx) => (
            <div key={tx._id} className="flex items-center justify-between py-3 border-b last:border-0">
              <div className="flex items-center gap-4">
                <div className="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center">
                  {getIcon(tx.direction)}
                </div>
                <div>
                  <p className="font-medium">{tx.description}</p>
                  <p className="text-xs text-gray-500">{tx.date}</p>
                </div>
              </div>

              <div className={`font-semibold ${tx.direction === 'CREDIT' ? 'text-green-600' : 'text-red-600'}`}>
                {tx.direction === 'CREDIT' ? '+' : '-'} ₹{Math.abs(tx.amount).toLocaleString('en-IN')}
              </div>
            </div>
          ))}

          <button 
            onClick={() => window.location.href = '/wallet/topup'}
            className="w-full mt-4 py-3 border border-dashed border-gray-300 rounded-xl text-gray-600 hover:bg-gray-50 flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Add Funds
          </button>
        </div>
      )}
    </div>
  );
};

export default WalletActivity;