'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import axios from 'axios';

export default function HomePage() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    origin: '',
    destination: '',
    departureDate: '',
    departureTime: '',
    price: '',
    amount: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Calculate amount if not provided
      const amount = formData.amount || formData.price;
      const amountKobo = Math.round(parseFloat(amount) * 100);
      
      const response = await axios.post('/api/payments/init', {
        tripId: 'custom-trip', // We'll handle custom trips
        seats: 1,
        passengerName: `${formData.firstName} ${formData.lastName}`,
        passengerEmail: formData.email,
        passengerPhone: formData.phone,
        customTrip: {
          origin: formData.origin,
          destination: formData.destination,
          departureAt: `${formData.departureDate}T${formData.departureTime}:00Z`,
          priceKobo: amountKobo
        }
      });

      // Redirect to Paystack payment page
      window.location.href = response.data.authorization_url;
    } catch (error: any) {
      alert(error.response?.data?.error || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Auto-calculate amount when price changes
    if (field === 'price' && !formData.amount) {
      setFormData(prev => ({ ...prev, amount: value }));
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <div className="max-w-4xl mx-auto p-6">
        {/* Logo Image */}
        <div className="flex justify-center mb-8">
          <img 
            src="/engracedupdated.png" 
            alt="Engraced Logo" 
            className="h-32 w-32 object-contain shadow-2xl"
          />
        </div>
        <div className="text-center mb-8">
          <h2 className="text-5xl font-bold text-white mb-4 bg-gradient-to-r from-gray-300 to-gray-100 bg-clip-text text-transparent">
            Book Your Journey
          </h2>
          <p className="text-gray-300 text-xl">Experience seamless travel with secure payments</p>
        </div>

        <Card className="shadow-2xl bg-gradient-to-br from-gray-50/95 to-gray-100/95 backdrop-blur-sm border border-gray-300/50 rounded-2xl">
          <CardHeader className="bg-gradient-to-r from-gray-700 to-gray-800 text-white rounded-t-2xl">
            <CardTitle className="text-2xl font-bold text-center">Book Your Trip</CardTitle>
            <CardDescription className="text-gray-200 text-center">
              Fill in your trip details and passenger information to proceed with payment
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Passenger Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                      <Label htmlFor="firstName" className="text-sm font-semibold text-gray-700">First Name</Label>
                      <Input
                        id="firstName"
                        value={formData.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        placeholder="Enter your first name"
                        className="h-12 border-2 border-gray-300 focus:border-gray-600 rounded-xl transition-all duration-200"
                        required
                      />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="lastName" className="text-sm font-semibold text-gray-700">Last Name</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    placeholder="Enter your last name"
                        className="h-12 border-2 border-gray-300 focus:border-gray-600 rounded-xl transition-all duration-200"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="email" className="text-sm font-semibold text-gray-700">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Enter your email"
                        className="h-12 border-2 border-gray-300 focus:border-gray-600 rounded-xl transition-all duration-200"
                    required
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="phone" className="text-sm font-semibold text-gray-700">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="Enter your phone number"
                        className="h-12 border-2 border-gray-300 focus:border-gray-600 rounded-xl transition-all duration-200"
                    required
                  />
                </div>
              </div>

              {/* Trip Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="origin" className="text-sm font-semibold text-gray-700">Origin</Label>
                  <Input
                    id="origin"
                    value={formData.origin}
                    onChange={(e) => handleInputChange('origin', e.target.value)}
                    placeholder="e.g., Abuja"
                        className="h-12 border-2 border-gray-300 focus:border-gray-600 rounded-xl transition-all duration-200"
                    required
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="destination" className="text-sm font-semibold text-gray-700">Destination</Label>
                  <Input
                    id="destination"
                    value={formData.destination}
                    onChange={(e) => handleInputChange('destination', e.target.value)}
                    placeholder="e.g., Lagos"
                        className="h-12 border-2 border-gray-300 focus:border-gray-600 rounded-xl transition-all duration-200"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="departureDate" className="text-sm font-semibold text-gray-700">Departure Date</Label>
                  <Input
                    id="departureDate"
                    type="date"
                    value={formData.departureDate}
                    onChange={(e) => handleInputChange('departureDate', e.target.value)}
                        className="h-12 border-2 border-gray-300 focus:border-gray-600 rounded-xl transition-all duration-200"
                    required
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="departureTime" className="text-sm font-semibold text-gray-700">Departure Time</Label>
                  <Input
                    id="departureTime"
                    type="time"
                    value={formData.departureTime}
                    onChange={(e) => handleInputChange('departureTime', e.target.value)}
                        className="h-12 border-2 border-gray-300 focus:border-gray-600 rounded-xl transition-all duration-200"
                    required
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="price" className="text-sm font-semibold text-gray-700">Price per Seat (₦)</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => handleInputChange('price', e.target.value)}
                    placeholder="e.g., 50000"
                        className="h-12 border-2 border-gray-300 focus:border-gray-600 rounded-xl transition-all duration-200"
                    required
                  />
                </div>
                <div className="space-y-3">
                  <Label htmlFor="amount" className="text-sm font-semibold text-gray-700">Total Amount (₦)</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={(e) => handleInputChange('amount', e.target.value)}
                    placeholder="Total amount to pay"
                        className="h-12 border-2 border-gray-300 focus:border-gray-600 rounded-xl transition-all duration-200"
                    required
                  />
                </div>
              </div>


              <div className="pt-6">
                  <Button 
                    type="submit" 
                    className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-800 hover:to-black text-white shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 rounded-xl" 
                    size="lg"
                    disabled={loading}
                  >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Processing Payment...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                      <span>Proceed to Payment</span>
                    </div>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

      </div>
    </main>
  );
}
