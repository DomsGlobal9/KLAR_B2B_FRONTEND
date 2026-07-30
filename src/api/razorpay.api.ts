import axios from 'axios';

const razorpayAPI = axios.create({
  baseURL: import.meta.env.VITE_PAYMENT_API_URL,
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface RazorpayOrderResponse {
  success: boolean;
  message: string;
  data: {
    order: {
      orderId: string;
      razorpayOrderId: string;
      amount: number;
      currency: string;
      status: string;
      paymentGateway: string;
      platform: string;
    };
    razorpayOrderId: string;
    razorpayKeyId: string;
    amount: number;
    currency: string;
    platform: string;
  };
}

export interface RazorpayVerifyResponse {
  success: boolean;
  message: string;
  data: {
    orderId: string;
    status: string;
    razorpayPaymentId?: string;
    platform?: string;
  };
}

export const createRazorpayOrder = async (orderData: {
  amount: number;
  userId: string;
  userEmail: string;
  mobile: string;
  clientType: string;
  currency?: string;
  platform?: string;
}) => {
  try {


    const payload = {
      ...orderData,
      platform: orderData.platform || 'B2B',
    };

    const response = await razorpayAPI.post('/api/pay/razorpay/create-order', payload);



    if (response.data?.success && response.data?.data) {
      console.log('Razorpay order created successfully:', {
        orderId: response.data.data.order.orderId,
        razorpayOrderId: response.data.data.razorpayOrderId,
        razorpayKeyId: response.data.data.razorpayKeyId,
        amount: response.data.data.amount,
        currency: response.data.data.currency,
        platform: response.data.data.platform,
      });
    }

    return response.data as RazorpayOrderResponse;
  } catch (error: any) {


    if (error.response) {


      throw new Error(error.response.data?.message || 'Failed to create Razorpay order');
    } else if (error.request) {

      throw new Error('Network error: Unable to connect to server');
    } else {

      throw error;
    }
  }
};

export const verifyRazorpayPayment = async (verifyData: {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  platform?: string;
}) => {
  try {


    const response = await razorpayAPI.post('/api/pay/razorpay/verify-payment', verifyData);



    return response.data as RazorpayVerifyResponse;
  } catch (error: any) {


    if (error.response) {


      throw new Error(error.response.data?.message || 'Failed to verify payment');
    } else if (error.request) {

      throw new Error('Network error: Unable to connect to server');
    } else {

      throw error;
    }
  }
};

export const getRazorpayOrder = async (orderId: string) => {
  try {


    const response = await razorpayAPI.get(`/api/pay/razorpay/order/${orderId}`);



    return response.data;
  } catch (error: any) {


    if (error.response) {
      throw new Error(error.response.data?.message || 'Failed to fetch order details');
    } else if (error.request) {
      throw new Error('Network error: Unable to connect to server');
    } else {
      throw error;
    }
  }
};

export const syncRazorpayOrderStatus = async (orderId: string) => {
  try {


    const response = await razorpayAPI.post(`/api/pay/razorpay/sync-order/${orderId}`);



    return response.data;
  } catch (error: any) {


    if (error.response) {
      throw new Error(error.response.data?.message || 'Failed to sync order status');
    } else if (error.request) {
      throw new Error('Network error: Unable to connect to server');
    } else {
      throw error;
    }
  }
};

export const getRazorpayPaymentStatus = async (paymentId: string, platform?: string) => {
  try {


    const params = platform ? `?platform=${platform}` : '';
    const response = await razorpayAPI.get(`/api/pay/razorpay/payment-status/${paymentId}${params}`);



    return response.data;
  } catch (error: any) {


    if (error.response) {
      throw new Error(error.response.data?.message || 'Failed to fetch payment status');
    } else if (error.request) {
      throw new Error('Network error: Unable to connect to server');
    } else {
      throw error;
    }
  }
};

export const getRazorpayOrderDetails = async (razorpayOrderId: string, platform?: string) => {
  try {


    const params = platform ? `?platform=${platform}` : '';
    const response = await razorpayAPI.get(`/api/pay/razorpay/razorpay-order/${razorpayOrderId}${params}`);



    return response.data;
  } catch (error: any) {


    if (error.response) {
      throw new Error(error.response.data?.message || 'Failed to fetch order details');
    } else if (error.request) {
      throw new Error('Network error: Unable to connect to server');
    } else {
      throw error;
    }
  }
};

export const initiateRazorpayPayment = async (paymentData: {
  amount: number;
  userId: string;
  userEmail: string;
  mobile: string;
  clientType: string;
  currency?: string;
  platform?: string;
}): Promise<{ success: boolean; orderId?: string; paymentId?: string; error?: string }> => {
  try {
    const payload = {
      ...paymentData,
      platform: paymentData.platform || 'B2B',
    };

    const orderResponse = await createRazorpayOrder(payload);

    if (!orderResponse.success) {
      throw new Error(orderResponse.message || 'Failed to create Razorpay order');
    }

    const { razorpayOrderId, razorpayKeyId, amount, currency, order, platform } = orderResponse.data;

    return new Promise((resolve, reject) => {
      if (!(window as any).Razorpay) {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => {
          initializeRazorpayCheckout();
        };
        script.onerror = () => {
          reject(new Error('Failed to load Razorpay SDK'));
        };
        document.body.appendChild(script);
      } else {
        initializeRazorpayCheckout();
      }

      function initializeRazorpayCheckout() {
        const options = {
          key: razorpayKeyId,
          amount: Math.round(amount * 100),
          currency: currency,
          name: 'Your Company Name',
          description: `Payment for order ${order.orderId}`,
          order_id: razorpayOrderId,
          handler: async (response: any) => {
            try {
              const verifyResponse = await verifyRazorpayPayment({
                orderId: order.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                platform: platform || 'B2B',
              });

              if (verifyResponse.success) {
                resolve({
                  success: true,
                  orderId: order.orderId,
                  paymentId: response.razorpay_payment_id,
                });
              } else {
                resolve({
                  success: false,
                  error: verifyResponse.message || 'Payment verification failed',
                });
              }
            } catch (error: any) {
              resolve({
                success: false,
                error: error.message || 'Payment verification failed',
              });
            }
          },
          prefill: {
            name: paymentData.userId,
            email: paymentData.userEmail,
            contact: paymentData.mobile,
          },
          notes: {
            userId: paymentData.userId,
            clientType: paymentData.clientType,
            platform: platform || 'B2B',
          },
          theme: {
            color: '#F37254',
          },
          modal: {
            ondismiss: () => {
              resolve({
                success: false,
                error: 'Payment cancelled by user',
              });
            },
          },
        };

        const razorpay = new (window as any).Razorpay(options);
        razorpay.open();
      }
    });
  } catch (error: any) {

    return {
      success: false,
      error: error.message || 'Failed to initiate Razorpay payment',
    };
  }
};

export default {
  createRazorpayOrder,
  verifyRazorpayPayment,
  getRazorpayOrder,
  syncRazorpayOrderStatus,
  getRazorpayPaymentStatus,
  getRazorpayOrderDetails,
  initiateRazorpayPayment,
};