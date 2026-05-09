import API from './api';

export interface WalletInfo {
  id: string;
  balance: number;
  currency: string;
  status: string;
  lowBalanceAlert: number;
}

export interface WalletResponse {
  success: boolean;
  data: WalletInfo;
  message?: string;
}

export interface DebitResponse {
  success: boolean;
  message: string;
  data: {
    transaction: {
      id: string;
      type: string;
      direction: string;
      amount: number;
      status: string;
    };
    newBalance: number;
  };
}

export const getWalletInfo = () => {
  return API.get<WalletResponse>('/user/wallet');
};

export const deductWalletBalance = (payload: {
  amount: number;
  referenceType: string;
  referenceId: string;
  description: string;
}) => {
  // Map referenceId to bookingId for the backend's bookingPayment wrapper
  return API.post<DebitResponse>('/user/book/pay', { 
    ...payload, 
    bookingId: payload.referenceId 
  });
};

export const refundWalletBalance = (payload: {
  amount: number;
  referenceType: string;
  referenceId: string;
  description: string;
}) => {
  return API.post<DebitResponse>('/user/wallet/credit', {
    ...payload,
    type: 'REFUND',
    paymentMethod: 'WALLET'
  });
};
