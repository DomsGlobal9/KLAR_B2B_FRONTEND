// services/wallet.service.ts
import API from './api';

export interface WalletData {
  balance: number;
  currency: string;
  status: string;
}

export const walletService = {
  getWallet: async (): Promise<WalletData> => {
    const response = await API.get('/b2b/wallet/');
    return response.data?.data || response.data;
  },
  getWalletActivity: async (limit = 5) => {
    const response = await API.get(`/b2b/wallet/transactions?limit=${limit}`);
    return response.data;
  },
  creditWallet: async (data: { amount: number, type: string, paymentMethod: string, referenceType?: string, referenceId?: string, description?: string }) => {
    const response = await API.post('/b2b/wallet/credit', data);
    return response.data;
  },
  debitWallet: async (data: { amount: number, type: string, description?: string, referenceType?: string, referenceId?: string }) => {
    const response = await API.post('/b2b/wallet/debit', data);
    return response.data;
  }
};
