'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

interface Trip {
  id: string;
  origin: string;
  destination: string;
  departureAt: string;
  priceKobo: number;
  seatsAvailable: number;
}

export default function PaymentPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    seats: 1,
    passengerName: '',
    passengerEmail: '',
    passengerPhone: ''
  });

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const response = await axios.get('/api/trips');
      setTrips(response.data);
    } catch (error) {
      console.error('Failed to fetch trips:', error);
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrip) return;

    setLoading(true);
    try {
      const response = await axios.post('/api/payments/init', {
        tripId: selectedTrip.id,
        ...formData
      });

      // Redirect to Paystack payment page
      window.location.href = response.data.authorization_url;
    } catch (error: any) {
      alert(error.response?.data?.error || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (kobo: number) => {
    return `₦${(kobo / 100).toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <main className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Book Your Trip</h1>
      
      {!selectedTrip ? (
        <div className="grid gap-4">
          <h2 className="text-xl font-semibold">Available Trips</h2>
          {trips.map((trip) => (
            <div key={trip.id} className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
                 onClick={() => setSelectedTrip(trip)}>
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold">{trip.origin} → {trip.destination}</h3>
                  <p className="text-gray-600">{formatDate(trip.departureAt)}</p>
                  <p className="text-sm text-gray-500">{trip.seatsAvailable} seats available</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold">{formatPrice(trip.priceKobo)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div>
          <button onClick={() => setSelectedTrip(null)} className="mb-4 text-blue-600 hover:underline">
            ← Back to trips
          </button>
          
          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h2 className="text-xl font-semibold mb-2">Selected Trip</h2>
            <p>{selectedTrip.origin} → {selectedTrip.destination}</p>
            <p>{formatDate(selectedTrip.departureAt)}</p>
            <p>Price: {formatPrice(selectedTrip.priceKobo)} per seat</p>
          </div>

          <form onSubmit={handleBooking} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Number of Seats</label>
              <input
                type="number"
                min="1"
                max={selectedTrip.seatsAvailable}
                value={formData.seats}
                onChange={(e) => setFormData({...formData, seats: parseInt(e.target.value)})}
                className="w-full p-2 border rounded"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Passenger Name</label>
              <input
                type="text"
                value={formData.passengerName}
                onChange={(e) => setFormData({...formData, passengerName: e.target.value})}
                className="w-full p-2 border rounded"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                value={formData.passengerEmail}
                onChange={(e) => setFormData({...formData, passengerEmail: e.target.value})}
                className="w-full p-2 border rounded"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <input
                type="tel"
                value={formData.passengerPhone}
                onChange={(e) => setFormData({...formData, passengerPhone: e.target.value})}
                className="w-full p-2 border rounded"
                required
              />
            </div>

            <div className="bg-blue-50 p-4 rounded">
              <p className="font-semibold">Total: {formatPrice(selectedTrip.priceKobo * formData.seats)}</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Processing...' : 'Proceed to Payment'}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
