'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useRideStore } from '@/store/useRideStore';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  User,
  Star,
  Search,
  DollarSign,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { formatCurrency } from '@/lib/utils';

export default function DriverHistoryPage() {
  const router = useRouter();
  const { user, token } = useRideStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');

  useEffect(() => {
    if (!token || user?.role !== 'DRIVER') {
      toast.error('Access denied');
      router.push('/');
    }
  }, [token, user, router]);

  // Mock ride history
  const rides = Array.from({ length: 20 }, (_, i) => ({
    id: `ride-${i + 1}`,
    passengerId: `user-${i + 1}`,
    passengerName: ['Priya Sharma', 'Rahul Kumar', 'Anita Desai', 'Vikram Singh', 'Neha Patel'][i % 5],
    passengerRating: 4 + Math.random(),
    pickupLocation: {
      address: ['Patia', 'Khandagiri', 'Nayapalli', 'Saheed Nagar', 'Jaydev Vihar'][i % 5] + ', Bhubaneswar',
      latitude: 20.2961,
      longitude: 85.8245,
    },
    dropLocation: {
      address: ['Airport', 'Railway Station', 'Vani Vihar', 'Chandrasekharpur', 'Bapuji Nagar'][i % 5] + ', Bhubaneswar',
      latitude: 20.2961,
      longitude: 85.8245,
    },
    fare: Math.floor(Math.random() * 200) + 50,
    distance: Math.random() * 15 + 2,
    duration: Math.floor(Math.random() * 40) + 10,
    completedAt: new Date(Date.now() - (i * 86400000 * Math.random() * 7)).toISOString(),
    rating: Math.floor(Math.random() * 2) + 4,
  }));

  const filteredRides = rides.filter(ride => {
    // Search filter
    if (searchQuery && !ride.passengerName.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !ride.pickupLocation.address.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !ride.dropLocation.address.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    // Date filter
    const rideDate = new Date(ride.completedAt);
    const now = new Date();
    const daysDiff = (now.getTime() - rideDate.getTime()) / (1000 * 60 * 60 * 24);

    if (selectedFilter === 'today' && daysDiff > 1) return false;
    if (selectedFilter === 'week' && daysDiff > 7) return false;
    if (selectedFilter === 'month' && daysDiff > 30) return false;

    return true;
  });

  const totalEarnings = filteredRides.reduce((sum, ride) => sum + ride.fare, 0);

  if (!token || user?.role !== 'DRIVER') {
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
                View your completed rides
              </p>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-3 gap-4"
        >
          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <Calendar className="h-8 w-8 text-primary-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {filteredRides.length}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Total Rides</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <DollarSign className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {formatCurrency(totalEarnings)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Total Earnings</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <Star className="h-8 w-8 text-yellow-500 mx-auto mb-2 fill-current" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {(filteredRides.reduce((sum, r) => sum + (r.rating || 0), 0) / filteredRides.length).toFixed(1)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Avg Rating</p>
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  placeholder="Search by passenger or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  icon={<Search className="h-5 w-5" />}
                />
                <div className="flex space-x-2">
                  {(['all', 'today', 'week', 'month'] as const).map((filter) => (
                    <Button
                      key={filter}
                      variant={selectedFilter === filter ? 'default' : 'outline'}
                      onClick={() => setSelectedFilter(filter)}
                      size="sm"
                      className="flex-1 capitalize"
                    >
                      {filter}
                    </Button>
                  ))}
                </div>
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
              <CardTitle>{filteredRides.length} Rides</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {filteredRides.map((ride, index) => (
                  <motion.div
                    key={ride.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-start space-x-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-lg font-bold text-white flex-shrink-0">
                      {ride.passengerName.charAt(0)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h3 className="font-bold text-gray-900 dark:text-gray-100">
                            {ride.passengerName}
                          </h3>
                          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                            <Calendar className="h-3 w-3 mr-1" />
                            {new Date(ride.completedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-green-600">
                            {formatCurrency(ride.fare)}
                          </p>
                          <div className="flex items-center justify-end">
                            {[...Array(ride.rating)].map((_, i) => (
                              <Star key={i} className="h-3 w-3 text-yellow-400 fill-current" />
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1">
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

                      <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                        <div className="flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {ride.distance.toFixed(1)} km • {ride.duration} min
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}