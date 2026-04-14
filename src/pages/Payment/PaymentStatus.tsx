import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

const PaymentStatus = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'processing' | 'success' | 'failed'>('processing');
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const orderId = searchParams.get('order_id');
    const paymentStatus = searchParams.get('payment_status');
    const cfOrderId = searchParams.get('cf_order_id');
    
    if (paymentStatus === 'SUCCESS') {
      setStatus('success');
      // Store success in session
      sessionStorage.setItem('paymentSuccess', 'true');
      sessionStorage.setItem('confirmedOrderId', orderId || '');
      
      // Redirect to booking confirmation after 3 seconds
      setTimeout(() => {
        navigate('/booking-confirmation');
      }, 3000);
      
    } else if (paymentStatus === 'FAILED') {
      setStatus('failed');
      sessionStorage.removeItem('bookingTimer');
      
      // Redirect back to payment after 5 seconds
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            navigate('/payment');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
    } else {
      // Poll for status from backend
      const pollStatus = async () => {
        try {
          const response = await fetch(`http://localhost:3000/api/payment/status/${cfOrderId || orderId}`);
          const data = await response.json();
          
          if (data.status === 'SUCCESS') {
            setStatus('success');
            setTimeout(() => navigate('/booking-confirmation'), 2000);
          } else if (data.status === 'FAILED') {
            setStatus('failed');
            setTimeout(() => navigate('/payment'), 3000);
          }
        } catch (error) {
          console.error('Status poll failed:', error);
        }
      };
      
      // Poll every 3 seconds
      const interval = setInterval(pollStatus, 3000);
      setTimeout(() => clearInterval(interval), 60000); // Stop after 1 minute
      
      return () => clearInterval(interval);
    }
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-8 text-center">
        {status === 'processing' && (
          <>
            <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-10 h-10 text-yellow-600 animate-pulse" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Processing Payment</h2>
            <p className="text-gray-600">Please wait while we confirm your payment...</p>
          </>
        )}
        
        {status === 'success' && (
          <>
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment Successful!</h2>
            <p className="text-gray-600">Redirecting to booking confirmation...</p>
          </>
        )}
        
        {status === 'failed' && (
          <>
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-10 h-10 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment Failed</h2>
            <p className="text-gray-600 mb-4">Your payment could not be processed.</p>
            <p className="text-sm text-gray-500">Redirecting in {countdown} seconds...</p>
            <button
              onClick={() => navigate('/payment')}
              className="mt-4 px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
            >
              Try Again
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentStatus;