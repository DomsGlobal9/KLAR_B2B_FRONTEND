import React, { useEffect } from 'react';
import { ArrowUpRight, ArrowDownLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../routes/routes.config';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { fetchWalletData, fetchTransactionHistory } from '../../../features/wallet/walletSlice';
import { formatDate } from '@/utils/date.utils';

const WalletSummary: React.FC = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { balance, loading, transactions } = useAppSelector(state => ({
        balance: state.wallet.balance,
        loading: state.wallet.loading,
        transactions: state.wallet.transactions
    }));

    useEffect(() => {
        dispatch(fetchWalletData());
        dispatch(fetchTransactionHistory(5));
    }, [dispatch]);

    const lastCredit = transactions.find(t => t.direction === 'CREDIT');
    const lastDebit = transactions.find(t => t.direction === 'DEBIT');

    return (
        <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                    <p className="text-gray-500 font-medium mb-1">Total Balance</p>
                    {loading && balance === 0 ? (
                        <div className="flex items-center gap-2 h-10">
                            <Loader2 className="animate-spin text-gray-400" size={28} />
                        </div>
                    ) : (
                        <h3 className="text-4xl font-black text-gray-900">
                            ₹ {balance.toLocaleString('en-IN')}
                        </h3>
                    )}
                    <div className="flex items-center gap-2 mt-2 text-green-600 bg-green-50 w-fit px-3 py-1 rounded-full text-xs font-bold">
                        <CheckCircle2 size={14} />
                        Verified Business Account
                    </div>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => navigate(ROUTES.WALLET)}
                        className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:bg-red-700 transition-all flex items-center gap-2"
                    >
                        View Full Wallet
                        <ArrowUpRight size={18} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-3 mb-2 text-gray-400">
                        <ArrowDownLeft size={16} />
                        <span className="text-xs font-black uppercase tracking-wider">Recent Top-up</span>
                    </div>
                    {lastCredit ? (
                        <>
                            <p className="text-lg font-black text-gray-900">+ ₹ {Math.abs(lastCredit.amount).toLocaleString('en-IN')}</p>
                            <p className="text-xs text-gray-500 font-medium mt-1">{formatDate(lastCredit.createdAt)}</p>
                        </>
                    ) : (
                        <p className="text-sm text-gray-400 font-medium">No recent top-ups</p>
                    )}
                </div>
                <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-3 mb-2 text-gray-400">
                        <ArrowUpRight size={16} />
                        <span className="text-xs font-black uppercase tracking-wider">Last Booking</span>
                    </div>
                    {lastDebit ? (
                        <>
                            <p className="text-lg font-black text-gray-900">- ₹ {Math.abs(lastDebit.amount).toLocaleString('en-IN')}</p>
                            <p className="text-xs text-gray-500 font-medium mt-1">{formatDate(lastDebit.createdAt)}</p>
                        </>
                    ) : (
                        <p className="text-sm text-gray-400 font-medium">No recent bookings</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default WalletSummary;
