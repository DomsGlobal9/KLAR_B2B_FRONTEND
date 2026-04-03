// services/wallet.service.ts
import API from './api';

export const walletService = {
  getWalletActivity: async (limit = 5) => {
    const response = await API.get(`/wallet/transactions?limit=${limit}`);
    return response.data;
  },
};