'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useRideStore } from '@/store/useRideStore';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Car,
  DollarSign,
  Clock,
  Star,
  MapPin,
  Phone,
  Navigation,
  CheckCircle,
  XCircle,
  TrendingUp,
  Calendar,
  User,
  Bell,
  Settings,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '@/lib/utils';
import { DriverStatus, RideStatus } from '@/types';

interface RideRequest {
  id: string;
  passengerId: string;
  passengerName: string;
  passengerRating: number;
  pickupLocation: {
    address: string;
    latitude: number;
    longitude: number;
  };
  dropLocation: {
    address: string;
    latitude: number;
    longitude: number;
  };
  vehicleType: string;
  estimatedFare: number;
  distance: number;
  estimatedTime: number;
  requestedAt: string;
}

export default function DriverDashboardPage() {
  const router = useRouter();
  const { user, token } = useRideStore();
  
  const [driverStatus, setDriverStatus] = useState<DriverStatus>(DriverStatus.AVAILABLE);
  const [activeRide, setActiveRide] = useState<any>(null);
  const [rideRequests, setRideRequests] = useState<RideRequest[]>([]);
  const [showRequests, setShowRequests] = useState(true);

  useEffect(() => {
    if (!token) {
      toast.error('Please login to access driver dashboard');
      router.push('/auth/login');
      return;
    }

    if (user?.role !== 'DRIVER') {
      toast.error('Access denied. Driver account required.');
      router.push('/');
      return;
    }

    // Simulate incoming ride requests
    simulateRideRequests();
  }, [token, user, router]);

  const simulateRideRequests = () => {
    // Add initial mock requests
    const mockRequests: RideRequest[] = [
      {
        id: 'req-1',
        passengerId: 'user-1',
        passengerName: 'Priya Sharma',
        passengerRating: 4.8,
        pickupLocation: {
          address: 'Patia, Bhubaneswar, Odisha',
          latitude: 20.3587,
          longitude: 85.8171,
        },
        dropLocation: {
          address: 'Jaydev Vihar, Bhubaneswar, Odisha',
          latitude: 20.2846,
          longitude: 85.8282,
        },
        vehicleType: 'CAR',
        estimatedFare: 150,
        distance: 8.5,
        estimatedTime: 20,
        requestedAt: new Date().toISOString(),
      },
      {
        id: 'req-2',
        passengerId: 'user-2',
        passengerName: 'Rahul Kumar',
        passengerRating: 4.6,
        pickupLocation: {
          address: 'Khandagiri, Bhubaneswar, Odisha',
          latitude: 20.2677,
          longitude: 85.7794,
        },
        dropLocation: {
          address: 'Nayapalli, Bhubaneswar, Odisha',
          latitude: 20.2927,
          longitude: 85.8121,
        },
        vehicleType: 'AUTO',
        estimatedFare: 80,
        distance: 5.2,
        estimatedTime: 15,
        requestedAt: new Date(Date.now() - 30000).toISOString(),
      },
    ];

    setRideRequests(mockRequests);

    // Simulate new requests every 30 seconds
    const interval = setInterval(() => {
      if (driverStatus === DriverStatus.AVAILABLE && !activeRide && Math.random() > 0.7) {
        const newRequest: RideRequest = {
          id: `req-${Date.now()}`,
          passengerId: `user-${Math.floor(Math.random() * 1000)}`,
          passengerName: ['Amit Singh', 'Neha Patel', 'Vikram Reddy', 'Anjali Mehta'][Math.floor(Math.random() * 4)],
          passengerRating: 4 + Math.random(),
          pickupLocation: {
            address: ['Patia', 'Saheed Nagar', 'Khandagiri', 'Chandrasekharpur'][Math.floor(Math.random() * 4)] + ', Bhubaneswar',
            latitude: 20.2961 + (Math.random() * 0.1),
            longitude: 85.8245 + (Math.random() * 0.1),
          },
          dropLocation: {
            address: ['Airport', 'Railway Station', 'Nayapalli', 'Jaydev Vihar'][Math.floor(Math.random() * 4)] + ', Bhubaneswar',
            latitude: 20.2961 + (Math.random() * 0.1),
            longitude: 85.8245 + (Math.random() * 0.1),
          },
          vehicleType: ['CAR', 'AUTO', 'BIKE'][Math.floor(Math.random() * 3)],
          estimatedFare: Math.floor(Math.random() * 150) + 50,
          distance: Math.random() * 10 + 2,
          estimatedTime: Math.floor(Math.random() * 25) + 10,
          requestedAt: new Date().toISOString(),
        };

        setRideRequests((prev) => [newRequest, ...prev]);
        toast.info('New ride request received! 🚗');
      }
    }, 30000);

    return () => clearInterval(interval);
  };

  const handleToggleStatus = () => {
    if (driverStatus === DriverStatus.AVAILABLE) {
      setDriverStatus(DriverStatus.OFFLINE);
      toast.info('You are now offline. You won\'t receive ride requests.');
    } else {
      setDriverStatus(DriverStatus.AVAILABLE);
      toast.success('You are now online and accepting rides! 🚗');
    }
  };

  const handleAcceptRide = (request: RideRequest) => {
    setRideRequests((prev) => prev.filter((r) => r.id !== request.id));
    setActiveRide({
      ...request,
      status: RideStatus.ACCEPTED,
      acceptedAt: new Date().toISOString(),
    });
    setDriverStatus(DriverStatus.BUSY);
    toast.success(`Ride accepted! Navigate to pickup location. 🎉`);
  };

  const handleRejectRide = (requestId: string) => {
    setRideRequests((prev) => prev.filter((r) => r.id !== requestId));
    toast.info('Ride request declined');
  };

  const handleStartRide = () => {
    if (activeRide) {
      setActiveRide({
        ...activeRide,
        status: RideStatus.IN_PROGRESS,
        startedAt: new Date().toISOString(),
      });
      toast.success('Ride started! Drive safely. 🚗');
    }
  };

  const handleCompleteRide = () => {
    if (activeRide) {
      toast.success(`Ride completed! You earned ${formatCurrency(activeRide.estimatedFare)} 🎉`);
      setActiveRide(null);
      setDriverStatus(DriverStatus.AVAILABLE);
    }
  };

  const handleCallPassenger = () => {
    toast.info('Calling passenger...');
  };

  const handleNavigate = () => {
    toast.info('Opening navigation...');
  };

  // Mock driver statistics
  const stats = {
    todayEarnings: 1250,
    todayRides: 8,
    weeklyEarnings: 6780,
    monthlyEarnings: 28950,
    rating: 4.7,
    totalRides: 342,
    acceptanceRate: 92,
  };

  if (!token || user?.role !== 'DRIVER') {
    return null;
  }

  return (
    <Layout>
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Driver Dashboard
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Welcome back, {user.name}!
            </p>
          </div>

          {/* Status Toggle */}
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-600 dark:text-gray-400">Status</p>
              <p className={`text-lg font-bold ${
                driverStatus === DriverStatus.AVAILABLE 
                  ? 'text-green-600' 
                  : driverStatus === DriverStatus.BUSY
                  ? 'text-yellow-600'
                  : 'text-gray-600'
              }`}>
                {driverStatus}
              </p>
            </div>
            <Button
              onClick={handleToggleStatus}
              disabled={driverStatus === DriverStatus.BUSY}
              className={
                driverStatus === DriverStatus.AVAILABLE
                  ? 'bg-green-600 hover:bg-green-700'
                  : ''
              }
            >
              {driverStatus === DriverStatus.AVAILABLE ? 'Go Offline' : 'Go Online'}
            </Button>
          </div>
        </motion.div>

        {/* Statistics Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4"
        >
          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <DollarSign className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {formatCurrency(stats.todayEarnings)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Today</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <Car className="h-8 w-8 text-primary-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {stats.todayRides}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Rides</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <Calendar className="h-8 w-8 text-secondary-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {formatCurrency(stats.weeklyEarnings)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">This Week</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <TrendingUp className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {formatCurrency(stats.monthlyEarnings)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">This Month</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <Star className="h-8 w-8 text-yellow-500 mx-auto mb-2 fill-current" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {stats.rating}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Rating</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <Clock className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {stats.totalRides}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Total Rides</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {stats.acceptanceRate}%
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Accept Rate</p>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Active Ride or Requests */}
          <div className="lg:col-span-2 space-y-6">
            {/* Active Ride */}
            {activeRide && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <Card className="border-none shadow-2xl bg-gradient-to-br from-primary-600 to-primary-800 text-white">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Active Ride</span>
                      <span className="inline-flex items-center rounded-full bg-white/20 px-3 py-1 text-sm font-medium backdrop-blur-sm">
                        {activeRide.status === RideStatus.ACCEPTED ? 'Pick Up' : 'In Progress'}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Passenger Info */}
                    <div className="flex items-center space-x-4 p-4 rounded-xl bg-white/10 backdrop-blur-sm">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-primary-700 text-xl font-bold flex-shrink-0">
                        {activeRide.passengerName.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-bold">{activeRide.passengerName}</h3>
                        <div className="flex items-center text-sm opacity-90">
                          <Star className="h-4 w-4 mr-1 fill-current" />
                          <span>{activeRide.passengerRating.toFixed(1)}</span>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={handleCallPassenger}
                        className="border-white text-white hover:bg-white/20 flex-shrink-0"
                      >
                        <Phone className="h-5 w-5" />
                      </Button>
                    </div>

                    {/* Route */}
                    <div className="space-y-3">
                      <div className="flex items-start space-x-3 p-3 rounded-xl bg-green-500/20 backdrop-blur-sm">
                        <MapPin className="h-5 w-5 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-xs opacity-75 mb-1">Pickup</p>
                          <p className="text-sm font-semibold">{activeRide.pickupLocation.address}</p>
                        </div>
                      </div>

                      <div className="flex items-start space-x-3 p-3 rounded-xl bg-red-500/20 backdrop-blur-sm">
                        <MapPin className="h-5 w-5 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-xs opacity-75 mb-1">Drop</p>
                          <p className="text-sm font-semibold">{activeRide.dropLocation.address}</p>
                        </div>
                      </div>
                    </div>

                    {/* Ride Info */}
                    <div className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-white/10 backdrop-blur-sm">
                      <div className="text-center">
                        <p className="text-2xl font-bold">{formatCurrency(activeRide.estimatedFare)}</p>
                        <p className="text-xs opacity-75">Fare</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold">{activeRide.distance.toFixed(1)} km</p>
                        <p className="text-xs opacity-75">Distance</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold">{activeRide.estimatedTime} min</p>
                        <p className="text-xs opacity-75">Time</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        onClick={handleNavigate}
                        className="bg-white text-primary-700 hover:bg-gray-100"
                      >
                        <Navigation className="h-4 w-4 mr-2" />
                        Navigate
                      </Button>
                      {activeRide.status === RideStatus.ACCEPTED ? (
                        <Button
                          onClick={handleStartRide}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Start Ride
                        </Button>
                      ) : (
                        <Button
                          onClick={handleCompleteRide}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Complete
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Ride Requests */}
            {!activeRide && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="border-none shadow-xl">
                  <CardHeader className="border-b border-gray-200 dark:border-gray-800">
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center space-x-2">
                        <Bell className="h-5 w-5 text-primary-600" />
                        <span>Ride Requests ({rideRequests.length})</span>
                      </span>
                      {driverStatus === DriverStatus.OFFLINE && (
                        <span className="text-sm font-normal text-gray-500">
                          Go online to receive requests
                        </span>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <AnimatePresence mode="popLayout">
                      {rideRequests.length === 0 ? (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="text-center py-12"
                        >
                          <Car className="h-16 w-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
                          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                            No Ride Requests
                          </h3>
                          <p className="text-gray-600 dark:text-gray-400">
                            {driverStatus === DriverStatus.OFFLINE
                              ? 'Go online to start receiving ride requests'
                              : 'Waiting for ride requests...'}
                          </p>
                        </motion.div>
                      ) : (
                        <div className="space-y-4">
                          {rideRequests.map((request, index) => (
                            <motion.div
                              key={request.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 20 }}
                              transition={{ delay: index * 0.1 }}
                              className="p-4 rounded-xl border-2 border-gray-200 dark:border-gray-800 hover:border-primary-400 dark:hover:border-primary-600 transition-all"
                            >
                              {/* Passenger Info */}
                              <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center space-x-3">
                                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-lg font-bold text-white flex-shrink-0">
                                    {request.passengerName.charAt(0)}
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-gray-900 dark:text-gray-100">
                                      {request.passengerName}
                                    </h4>
                                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                                      <Star className="h-4 w-4 text-yellow-400 mr-1 fill-current" />
                                      <span>{request.passengerRating.toFixed(1)}</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-2xl font-bold text-green-600">
                                    {formatCurrency(request.estimatedFare)}
                                  </p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {request.distance.toFixed(1)} km • {request.estimatedTime} min
                                  </p>
                                </div>
                              </div>

                              {/* Route */}
                              <div className="space-y-2 mb-4">
                                <div className="flex items-start space-x-2">
                                  <MapPin className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                  <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {request.pickupLocation.address}
                                  </p>
                                </div>
                                <div className="flex items-start space-x-2">
                                  <MapPin className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                                  <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {request.dropLocation.address}
                                  </p>
                                </div>
                              </div>

                              {/* Actions */}
                              <div className="flex space-x-3">
                                <Button
                                  onClick={() => handleAcceptRide(request)}
                                  className="flex-1 bg-green-600 hover:bg-green-700"
                                >
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Accept
                                </Button>
                                <Button
                                  onClick={() => handleRejectRide(request.id)}
                                  variant="outline"
                                  className="flex-1"
                                >
                                  <XCircle className="h-4 w-4 mr-2" />
                                  Decline
                                </Button>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>

          {/* Right Column - Quick Actions & Info */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => router.push('/driver/earnings')}
                  >
                    <DollarSign className="h-4 w-4 mr-3" />
                    View Earnings
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => router.push('/driver/history')}
                  >
                    <Clock className="h-4 w-4 mr-3" />
                    Ride History
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => router.push('/profile')}
                  >
                    <User className="h-4 w-4 mr-3" />
                    My Profile
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => router.push('/settings')}
                  >
                    <Settings className="h-4 w-4 mr-3" />
                    Settings
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Today's Goals */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <CardTitle>Today's Goals</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Earnings Goal */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Earnings
                      </span>
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                        {formatCurrency(stats.todayEarnings)} / {formatCurrency(1500)}
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-green-500 to-green-600 transition-all"
                        style={{ width: `${(stats.todayEarnings / 1500) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Rides Goal */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Rides
                      </span>
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                        {stats.todayRides} / 10
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary-500 to-primary-600 transition-all"
                        style={{ width: `${(stats.todayRides / 10) * 100}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Tips */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="border-none shadow-xl bg-gradient-to-br from-secondary-500 to-secondary-700 text-white">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Star className="h-5 w-5 fill-current" />
                    <span>Pro Tip</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm opacity-90">
                    Accept rides during peak hours (8-10 AM & 6-9 PM) to maximize your earnings. Stay in high-demand areas for more requests!
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}