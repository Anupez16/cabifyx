'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useRideStore } from '@/store/useRideStore';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft,
  Calendar,
  MapPin,
  Clock,
  User,
  Users,
  Filter,
  Download,
  Search,
  Star,
  TrendingDown,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { formatCurrency } from '@/lib/utils';
import { getRideHistory } from '@/lib/api';
import { Ride, RideType, VehicleType } from '@/types';
import { Input } from '@/components/ui/input';

export default function RideHistoryPage() {
  const router = useRouter();
  const { user, token } = useRideStore();
  
  const [rides, setRides] = useState<Ride[]>([]);
  const [filteredRides, setFilteredRides] = useState<Ride[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'hail' | 'share'>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');

  useEffect(() => {
    if (!token) {
      toast.error('Please login to view ride history');
      router.push('/auth/login');
      return;
    }

    loadRideHistory();
  }, [token, router]);

  useEffect(() => {
    applyFilters();
  }, [rides, searchQuery, filterType, selectedMonth]);

  const loadRideHistory = async () => {
    if (!token) return;
    
    setIsLoading(true);
    try {
      const response = await getRideHistory(token);
      
      // Generate mock ride history
      const mockRides: Ride[] = Array.from({ length: 15 }, (_, i) => ({
        id: `ride-${i + 1}`,
        userId: user?.id || '',
        rideType: i % 3 === 0 ? RideType.SHARE : RideType.HAIL,
        vehicleType: ['CAR', 'AUTO', 'BIKE'][i % 3] as VehicleType,
        pickupLocation: {
          address: ['Patia', 'Khandagiri', 'Nayapalli', 'Jaydev Vihar', 'Saheed Nagar'][i % 5] + ', Bhubaneswar',
          latitude: 20.2961 + (Math.random() * 0.1),
          longitude: 85.8245 + (Math.random() * 0.1),
        },
        dropLocation: {
          address: ['Airport', 'Railway Station', 'Vani Vihar', 'Chandrasekharpur', 'Bapuji Nagar'][i % 5] + ', Bhubaneswar',
          latitude: 20.2961 + (Math.random() * 0.1),
          longitude: 85.8245 + (Math.random() * 0.1),
        },
        status: 'COMPLETED' as any,
        fare: Math.floor(Math.random() * 200) + 50,
        distance: Math.random() * 15 + 2,
        estimatedTime: Math.floor(Math.random() * 30) + 10,
        createdAt: new Date(Date.now() - (i * 86400000 * Math.random() * 7)).toISOString(),
        rating: Math.floor(Math.random() * 2) + 4,
      }));
      
      setRides(mockRides);
      setFilteredRides(mockRides);
    } catch (error) {
      console.error('Failed to load ride history:', error);
      toast.error('Failed to load ride history');
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...rides];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (ride) =>
          ride.pickupLocation.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ride.dropLocation.address.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Type filter
    if (filterType !== 'all') {
      filtered = filtered.filter((ride) =>
        filterType === 'hail' ? ride.rideType === RideType.HAIL : ride.rideType === RideType.SHARE
      );
    }

    // Month filter
    if (selectedMonth !== 'all') {
      const monthIndex = parseInt(selectedMonth);
      filtered = filtered.filter((ride) => {
        const rideMonth = new Date(ride.createdAt).getMonth();
        return rideMonth === monthIndex;
      });
    }

    setFilteredRides(filtered);
  };

  const handleDownloadHistory = () => {
    toast.success('Downloading ride history...');
    // Implement download logic
  };

  const calculateStats = () => {
    const totalRides = filteredRides.length;
    const totalSpent = filteredRides.reduce((sum, ride) => sum + ride.fare, 0);
    const hailRides = filteredRides.filter((r) => r.rideType === RideType.HAIL).length;
    const shareRides = filteredRides.filter((r) => r.rideType === RideType.SHARE).length;

    return { totalRides, totalSpent, hailRides, shareRides };
  };

  const stats = calculateStats();

  if (!token) {
    return null;
  }

  return (
    <Layout>
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="rounded-full"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Ride History
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                View and manage your past rides
              </p>
            </div>
          </div>
          <Button variant="outline" onClick={handleDownloadHistory}>
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <Calendar className="h-8 w-8 text-primary-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {stats.totalRides}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Total Rides</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <TrendingDown className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {formatCurrency(stats.totalSpent)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Total Spent</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <User className="h-8 w-8 text-primary-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {stats.hailRides}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Hail Rides</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <Users className="h-8 w-8 text-secondary-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {stats.shareRides}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Share Rides</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-none shadow-xl">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Search */}
                <div>
                  <Input
                    placeholder="Search by location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    icon={<Search className="h-5 w-5" />}
                  />
                </div>

                {/* Type Filter */}
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as any)}
                  className="flex h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                >
                  <option value="all">All Rides</option>
                  <option value="hail">Hail Only</option>
                  <option value="share">Share Only</option>
                </select>

                {/* Month Filter */}
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="flex h-12 w-full rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                >
                  <option value="all">All Months</option>
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i} value={i}>
                      {new Date(2024, i).toLocaleString('default', { month: 'long' })}
                    </option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Rides List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle>
                {filteredRides.length} Ride{filteredRides.length !== 1 ? 's' : ''}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {isLoading ? (
                <div className="text-center py-12">
                  <div className="spinner mx-auto mb-4"></div>
                  <p className="text-gray-500 dark:text-gray-400">Loading rides...</p>
                </div>
              ) : filteredRides.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="h-16 w-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                    No Rides Found
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Try adjusting your filters or book a new ride
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredRides.map((ride, index) => (
                    <motion.div
                      key={ride.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-start space-x-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                      onClick={() => router.push(`/ride/${ride.id}`)}
                    >
                      <div
                        className={`flex h-14 w-14 items-center justify-center rounded-full flex-shrink-0 ${
                          ride.rideType === RideType.HAIL
                            ? 'bg-gradient-to-br from-primary-500 to-primary-700'
                            : 'bg-gradient-to-br from-secondary-500 to-secondary-700'
                        } text-white shadow-lg`}
                      >
                        {ride.rideType === RideType.HAIL ? (
                          <User className="h-6 w-6" />
                        ) : (
                          <Users className="h-6 w-6" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                              {ride.vehicleType}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                ride.rideType === RideType.HAIL
                                  ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-300'
                                  : 'bg-secondary-100 text-secondary-700 dark:bg-secondary-900 dark:text-secondary-300'
                              }`}
                            >
                              {ride.rideType}
                            </span>
                          </div>
                          <span className="text-xl font-bold text-gray-900 dark:text-gray-100">
                            {formatCurrency(ride.fare)}
                          </span>
                        </div>

                        <div className="space-y-1 mb-2">
                          <div className="flex items-start space-x-2">
                            <MapPin className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {ride.pickupLocation.address}
                            </p>
                          </div>
                          <div className="flex items-start space-x-2">
                            <MapPin className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {ride.dropLocation.address}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                            <div className="flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              {new Date(ride.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </div>
                            <div className="flex items-center">
                              <Clock className="h-3 w-3 mr-1" />
                              {ride.distance.toFixed(1)} km
                            </div>
                          </div>
                          {ride.rating && (
                            <div className="flex items-center">
                              {[...Array(ride.rating)].map((_, i) => (
                                <Star
                                  key={i}
                                  className="h-3 w-3 text-yellow-400 fill-current"
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}