'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function FailedPage() {
  const searchParams = useSearchParams();
  const reference = searchParams.get('reference');
  const error = searchParams.get('error');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-white">Processing...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-6">
      <div className="max-w-2xl mx-auto">
        {/* Failure Header */}
        <div className="text-center mb-8">
          <div className="bg-red-100 rounded-full p-6 w-20 h-20 mx-auto mb-6 flex items-center justify-center">
            <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          
          <h1 className="text-4xl font-bold text-white mb-4">Payment Failed</h1>
          <p className="text-gray-300 text-lg">
            Don't worry, this happens sometimes. Let's get you back on track!
          </p>
        </div>

        {/* Error Details Card */}
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl shadow-2xl p-8 mb-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">What Happened?</h2>
            <p className="text-gray-600">We couldn't process your payment at this time</p>
          </div>
          
          {reference && (
            <div className="bg-gray-100 p-4 rounded-lg mb-6">
              <p className="text-sm text-gray-600 mb-1">Transaction Reference:</p>
              <p className="font-mono text-lg font-semibold text-gray-800">{reference}</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-6">
              <p className="text-sm text-red-600 mb-1">Error Details:</p>
              <p className="text-red-800 font-medium">{error}</p>
            </div>
          )}

          <div className="space-y-4 mb-6">
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-gray-600">Payment Status:</span>
              <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-semibold">Failed</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-gray-600">Date:</span>
              <span className="text-gray-800 font-medium">{new Date().toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-200">
              <span className="text-gray-600">Time:</span>
              <span className="text-gray-800 font-medium">{new Date().toLocaleTimeString()}</span>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-600 mb-2">Common Reasons for Payment Failure:</p>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Insufficient funds in your account</li>
              <li>• Incorrect card details entered</li>
              <li>• Network connectivity issues</li>
              <li>• Bank declined the transaction</li>
            </ul>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="space-y-4">
          <Link 
            href="/" 
            className="block w-full bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-800 hover:to-black text-white py-4 px-6 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 flex items-center justify-center space-x-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Try Payment Again</span>
          </Link>
          
          <Link 
            href="/" 
            className="block w-full bg-gray-100 text-gray-700 py-4 px-6 rounded-xl font-semibold text-lg hover:bg-gray-200 transition-all duration-200 text-center"
          >
            Start New Booking
          </Link>
        </div>

        {/* Help Section */}
        <div className="bg-gray-800 rounded-xl p-6 mt-8">
          <h3 className="text-white font-semibold mb-3">Need Help?</h3>
          <div className="space-y-2 text-gray-300">
            <p className="text-sm">• Check your card details and try again</p>
            <p className="text-sm">• Contact your bank if the issue persists</p>
            <p className="text-sm">• Try a different payment method</p>
            <p className="text-sm">• Contact us: support@engracedsmile.com</p>
          </div>
        </div>
      </div>
    </main>
  );
}
