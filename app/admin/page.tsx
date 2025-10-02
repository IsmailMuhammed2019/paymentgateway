'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Booking {
  id: string;
  passengerName: string;
  passengerEmail: string;
  passengerPhone: string;
  seats: number;
  amountKobo: number;
  status: string;
  createdAt: string;
  trip: {
    origin: string;
    destination: string;
    departureAt: string;
  };
  payment?: {
    reference: string;
    status: string;
    paidAt?: string;
  };
}

interface Payment {
  id: string;
  reference: string;
  amountKobo: number;
  status: string;
  paidAt?: string;
  createdAt: string;
  booking: {
    passengerName: string;
    passengerEmail: string;
    trip: {
      origin: string;
      destination: string;
    };
  };
}

export default function AdminPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('ALL');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  
  // Pagination states
  const [currentBookingPage, setCurrentBookingPage] = useState(1);
  const [currentPaymentPage, setCurrentPaymentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [bookingsRes, paymentsRes] = await Promise.all([
        axios.get('/api/bookings'),
        axios.get('/api/payments')
      ]);
      setBookings(bookingsRes.data);
      setPayments(paymentsRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      case 'SUCCESS': return 'bg-green-100 text-green-800';
      case 'FAILED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Filter functions
  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = !searchTerm || 
      booking.passengerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.passengerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.trip.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.trip.destination.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = bookingStatusFilter === 'ALL' || booking.status === bookingStatusFilter;
    
    const matchesDate = !dateFrom || !dateTo || 
      (new Date(booking.createdAt) >= new Date(dateFrom) && new Date(booking.createdAt) <= new Date(dateTo));
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = !searchTerm || 
      payment.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.booking.passengerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.booking.passengerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.booking.trip.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.booking.trip.destination.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = paymentStatusFilter === 'ALL' || payment.status === paymentStatusFilter;
    
    const matchesDate = !dateFrom || !dateTo || 
      (new Date(payment.createdAt) >= new Date(dateFrom) && new Date(payment.createdAt) <= new Date(dateTo));
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const clearFilters = () => {
    setSearchTerm('');
    setBookingStatusFilter('ALL');
    setPaymentStatusFilter('ALL');
    setDateFrom('');
    setDateTo('');
    setCurrentBookingPage(1);
    setCurrentPaymentPage(1);
  };

  // Pagination logic
  const totalBookingPages = Math.ceil(filteredBookings.length / itemsPerPage);
  const totalPaymentPages = Math.ceil(filteredPayments.length / itemsPerPage);
  
  const startBookingIndex = (currentBookingPage - 1) * itemsPerPage;
  const endBookingIndex = startBookingIndex + itemsPerPage;
  const paginatedBookings = filteredBookings.slice(startBookingIndex, endBookingIndex);
  
  const startPaymentIndex = (currentPaymentPage - 1) * itemsPerPage;
  const endPaymentIndex = startPaymentIndex + itemsPerPage;
  const paginatedPayments = filteredPayments.slice(startPaymentIndex, endPaymentIndex);

  const handleBookingPageChange = (page: number) => {
    setCurrentBookingPage(page);
  };

  const handlePaymentPageChange = (page: number) => {
    setCurrentPaymentPage(page);
  };

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentBookingPage(1);
    setCurrentPaymentPage(1);
  }, [searchTerm, bookingStatusFilter, paymentStatusFilter, dateFrom, dateTo]);

  // Pagination component
  const Pagination = ({ 
    currentPage, 
    totalPages, 
    onPageChange, 
    totalItems, 
    itemsPerPage 
  }: {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    totalItems: number;
    itemsPerPage: number;
  }) => {
    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);

    const getPageNumbers = () => {
      const pages = [];
      const maxVisiblePages = 5;
      
      if (totalPages <= maxVisiblePages) {
        for (let i = 1; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        if (currentPage <= 3) {
          for (let i = 1; i <= 4; i++) {
            pages.push(i);
          }
          pages.push('...');
          pages.push(totalPages);
        } else if (currentPage >= totalPages - 2) {
          pages.push(1);
          pages.push('...');
          for (let i = totalPages - 3; i <= totalPages; i++) {
            pages.push(i);
          }
        } else {
          pages.push(1);
          pages.push('...');
          for (let i = currentPage - 1; i <= currentPage + 1; i++) {
            pages.push(i);
          }
          pages.push('...');
          pages.push(totalPages);
        }
      }
      
      return pages;
    };

    if (totalPages <= 1) return null;

    return (
      <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200 sm:px-6">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center">
            <p className="text-sm text-gray-700">
              Showing <span className="font-medium">{startItem}</span> to{' '}
              <span className="font-medium">{endItem}</span> of{' '}
              <span className="font-medium">{totalItems}</span> results
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              variant="outline"
              size="sm"
              className="bg-gray-50 hover:bg-gray-100"
            >
              Previous
            </Button>
            
            <div className="flex space-x-1">
              {getPageNumbers().map((page, index) => (
                <button
                  key={index}
                  onClick={() => typeof page === 'number' && onPageChange(page)}
                  disabled={page === '...'}
                  className={`px-3 py-2 text-sm font-medium rounded-md ${
                    page === currentPage
                      ? 'bg-gray-600 text-white'
                      : page === '...'
                      ? 'text-gray-400 cursor-default'
                      : 'text-gray-700 bg-white hover:bg-gray-50 border border-gray-300'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
            
            <Button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              variant="outline"
              size="sm"
              className="bg-gray-50 hover:bg-gray-100"
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return <main className="p-6">Loading...</main>;
  }

  const totalRevenue = filteredPayments
    .filter(p => p.status === 'SUCCESS')
    .reduce((sum, p) => sum + p.amountKobo, 0);

  const totalBookings = filteredBookings.length;
  const successfulPayments = filteredPayments.filter(p => p.status === 'SUCCESS').length;

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 bg-gradient-to-r from-gray-300 to-gray-100 bg-clip-text text-transparent">Admin Dashboard</h1>
          <p className="text-gray-300">Manage bookings and track payments</p>
        </div>

        {/* Filter Controls */}
        <div className="bg-gradient-to-br from-gray-50/95 to-gray-100/95 rounded-xl shadow-lg border border-gray-300/50 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Filters & Search</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <Input
                type="text"
                placeholder="Search by name, email, route..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>

            {/* Booking Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Booking Status</label>
              <select
                value={bookingStatusFilter}
                onChange={(e) => setBookingStatusFilter(e.target.value)}
                className="w-full h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="PAID">Paid</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>

            {/* Payment Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Payment Status</label>
              <select
                value={paymentStatusFilter}
                onChange={(e) => setPaymentStatusFilter(e.target.value)}
                className="w-full h-10 px-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                <option value="ALL">All Statuses</option>
                <option value="INITIATED">Initiated</option>
                <option value="SUCCESS">Success</option>
                <option value="FAILED">Failed</option>
              </select>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <div className="flex space-x-2">
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="flex-1"
                />
                <Input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              Showing {filteredBookings.length} bookings and {filteredPayments.length} payments
            </div>
            <Button
              onClick={clearFilters}
              variant="outline"
              className="bg-gray-100 hover:bg-gray-200 text-gray-700"
            >
              Clear Filters
            </Button>
          </div>
        </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-xl shadow-lg border border-gray-300">
          <h3 className="text-sm font-medium text-gray-700">Total Revenue</h3>
          <p className="text-2xl font-bold text-gray-600">{formatPrice(totalRevenue)}</p>
        </div>
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-xl shadow-lg border border-gray-300">
          <h3 className="text-sm font-medium text-gray-700">Total Bookings</h3>
          <p className="text-2xl font-bold text-gray-600">{totalBookings}</p>
        </div>
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-xl shadow-lg border border-gray-300">
          <h3 className="text-sm font-medium text-gray-700">Successful Payments</h3>
          <p className="text-2xl font-bold text-gray-600">{successfulPayments}</p>
        </div>
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-xl shadow-lg border border-gray-300">
          <h3 className="text-sm font-medium text-gray-700">Success Rate</h3>
          <p className="text-2xl font-bold text-gray-600">
            {totalBookings > 0 ? Math.round((successfulPayments / totalBookings) * 100) : 0}%
          </p>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-gradient-to-br from-gray-50/95 to-gray-100/95 rounded-xl shadow-lg border border-gray-300/50 mb-8">
        <div className="p-6 border-b border-gray-300">
          <h2 className="text-xl font-semibold text-gray-800">Recent Bookings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Passenger</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trip</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Seats</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {paginatedBookings.map((booking) => (
                <tr key={booking.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium">{booking.passengerName}</div>
                      <div className="text-sm text-gray-500">{booking.passengerEmail}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">{booking.trip.origin} → {booking.trip.destination}</div>
                    <div className="text-sm text-gray-500">{formatDate(booking.trip.departureAt)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{booking.seats}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{formatPrice(booking.amountKobo)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(booking.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Bookings Pagination */}
        <Pagination
          currentPage={currentBookingPage}
          totalPages={totalBookingPages}
          onPageChange={handleBookingPageChange}
          totalItems={filteredBookings.length}
          itemsPerPage={itemsPerPage}
        />
      </div>

      {/* Payments Table */}
      <div className="bg-gradient-to-br from-gray-50/95 to-gray-100/95 rounded-xl shadow-lg border border-gray-300/50">
        <div className="p-6 border-b border-gray-300">
          <h2 className="text-xl font-semibold text-gray-800">Payment History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reference</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Passenger</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trip</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Paid At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {paginatedPayments.map((payment) => (
                <tr key={payment.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono">{payment.reference}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium">{payment.booking.passengerName}</div>
                      <div className="text-sm text-gray-500">{payment.booking.passengerEmail}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{payment.booking.trip.origin} → {payment.booking.trip.destination}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{formatPrice(payment.amountKobo)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(payment.status)}`}>
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {payment.paidAt ? formatDate(payment.paidAt) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Payments Pagination */}
        <Pagination
          currentPage={currentPaymentPage}
          totalPages={totalPaymentPages}
          onPageChange={handlePaymentPageChange}
          totalItems={filteredPayments.length}
          itemsPerPage={itemsPerPage}
        />
      </div>
    </div>
    </main>
  );
}
