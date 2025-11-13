'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useRideStore } from '@/store/useRideStore';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  MapPin, 
  Clock, 
  DollarSign,
  MessageSquare,
  CheckCircle,
  Loader2,
  User,
  Car,
  Bike,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { findOrCreateBench, joinBench } from '@/lib/api';
import { BenchStatus, VehicleType } from '@/types';
import { formatCurrency } from '@/lib/utils';

export default function ShareBookingPage() {
  const router = useRouter();
  const {
    user,
    token,
    pickupLocation,
    dropLocation,
    selectedVehicleType,
    setCurrentBench,
  } = useRideStore();

  const [benchStatus, setBenchStatus] = useState<'searching' | 'waiting' | 'ready'>('searching');
  const [benchId, setBenchId] = useState<string | null>(null);
  const [benchUsers, setBenchUsers] = useState<any[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType | null>(selectedVehicleType);
  const [isReady, setIsReady] = useState(false);
  const [timer, setTimer] = useState(20);
  const [estimatedFare, setEstimatedFare] = useState(150);

  useEffect(() => {
    if (!token || !pickupLocation || !dropLocation) {
      toast.error('Missing booking information');
      router.push('/book');
      return;
    }

    handleFindBench();
  }, []);

  // Timer countdown when both users are ready
  useEffect(() => {
    if (benchStatus === 'ready' && timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            handleConfirmBooking();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [benchStatus, timer]);

  const handleFindBench = async () => {
    if (!pickupLocation || !dropLocation || !token) return;

    setBenchStatus('searching');

    try {
      const response = await findOrCreateBench(pickupLocation, dropLocation, token);

      if (response.success && response.data) {
        setBenchId(response.data.id);
        setCurrentBench(response.data);
        
        // Simulate other users joining
        setTimeout(() => {
          const mockUser = {
            userId: 'user-2',
            userName: 'Sarah Johnson',
            userPhone: '9876543210',
            pickupLocation: pickupLocation,
            dropLocation: dropLocation,
            distanceRatio: 0.5,
            fareShare: estimatedFare * 0.5,
            selectedVehicleType: null,
            isReady: false,
            joinedAt: new Date().toISOString(),
          };
          
          setBenchUsers([mockUser]);
          setBenchStatus('waiting');
          toast.success('Another user joined your bench! 👥');
        }, 3000);
      } else {
        toast.error('Failed to find/create bench');
        router.push('/book');
      }
    } catch (error) {
      console.error('Bench error:', error);
      toast.error('An error occurred');
      router.push('/book');
    }
  };

  const handleVehicleSelect = (vehicle: VehicleType) => {
    setSelectedVehicle(vehicle);
    toast.info(`You selected ${vehicle}`);
    
    // Simulate other user selecting same vehicle
    setTimeout(() => {
      setBenchUsers((prev) =>
        prev.map((u) => ({ ...u, selectedVehicleType: vehicle }))
      );
      toast.success('Both users selected the same vehicle! 🎉');
    }, 2000);
  };

  const handleToggleReady = () => {
    setIsReady(!isReady);
    
    if (!isReady) {
      toast.success('You are ready to go! ✅');
      
      // Simulate other user also ready
      setTimeout(() => {
        setBenchUsers((prev) =>
          prev.map((u) => ({ ...u, isReady: true }))
        );
        setBenchStatus('ready');
        toast.success('Both users are ready! Booking in 20 seconds... ⏱️');
      }, 2000);
    } else {
      toast.info('Ready status cancelled');
    }
  };

  const handleConfirmBooking = () => {
    toast.success('Ride booked successfully! Finding driver... 🚗');
    setTimeout(() => {
      router.push('/book/hail'); // Reuse hail flow for driver assignment
    }, 1500);
  };

  const handleOpenChat = () => {
    if (benchId) {
      router.push(`/chat/${benchId}`);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-4xl space-y-6">
        <AnimatePresence mode="wait">
          {/* Searching for Bench */}
          {benchStatus === 'searching' && (
            <motion.div
              key="searching"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-12"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-secondary-500 to-secondary-700 shadow-xl"
              >
                <Users className="h-12 w-12 text-white" />
              </motion.div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Finding Your Bench
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Looking for riders on the same route...
              </p>
            </motion.div>
          )}

          {/* Waiting in Bench */}
          {(benchStatus === 'waiting' || benchStatus === 'ready') && (
            <motion.div
              key="waiting"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Header */}
              <Card className="border-none shadow-xl bg-gradient-to-br from-secondary-500 to-secondary-700 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold mb-1">Share Bench</h2>
                      <p className="text-secondary-100">
                        {benchStatus === 'ready' 
                          ? `Booking in ${timer} seconds...`
                          : 'Waiting for all users to be ready'
                        }
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-secondary-100 mb-1">Total Users</p>
                      <p className="text-4xl font-bold">{benchUsers.length + 1}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Route Info */}
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MapPin className="h-5 w-5 text-primary-600" />
                    <span>Your Route</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start space-x-3 p-3 rounded-xl bg-green-50 dark:bg-green-950">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500 flex-shrink-0">
                      <MapPin className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Pickup</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {pickupLocation?.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 p-3 rounded-xl bg-red-50 dark:bg-red-950">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500 flex-shrink-0">
                      <MapPin className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Drop</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {dropLocation?.address}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Users in Bench */}
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <Users className="h-5 w-5 text-primary-600" />
                      <span>Bench Members</span>
                    </span>
                    <Button size="sm" variant="outline" onClick={handleOpenChat}>
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Chat
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Current User */}
                  <div className="flex items-center justify-between p-4 rounded-xl bg-primary-50 dark:bg-primary-950 border-2 border-primary-600">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-lg font-bold text-white">
                        {user?.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-gray-100">
                          {user?.name} (You)
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {selectedVehicle ? `Selected: ${selectedVehicle}` : 'Select vehicle'}
                        </p>
                      </div>
                    </div>
                    {isReady && (
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    )}
                  </div>

                  {/* Other Users */}
                  {benchUsers.map((benchUser, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-secondary-500 to-secondary-700 text-lg font-bold text-white">
                          {benchUser.userName?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-gray-100">
                            {benchUser.userName}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {benchUser.selectedVehicleType 
                              ? `Selected: ${benchUser.selectedVehicleType}`
                              : 'Selecting vehicle...'
                            }
                          </p>
                        </div>
                      </div>
                      {benchUser.isReady && (
                        <CheckCircle className="h-6 w-6 text-green-500" />
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Vehicle Selection */}
              {!selectedVehicle && (
                <Card className="border-none shadow-xl">
                  <CardHeader>
                    <CardTitle>Select Vehicle Type</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { type: VehicleType.CAR, icon: Car, name: 'Car', fare: 200 },
                        { type: VehicleType.AUTO, icon: Car, name: 'Auto', fare: 130 },
                        { type: VehicleType.BIKE, icon: Bike, name: 'Bike', fare: 100 },
                      ].map((vehicle) => (
                        <motion.button
                          key={vehicle.type}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleVehicleSelect(vehicle.type)}
                          className="p-4 rounded-xl border-2 border-gray-200 hover:border-primary-600 dark:border-gray-800 transition-all"
                        >
                          <vehicle.icon className="h-8 w-8 mx-auto mb-2 text-gray-600 dark:text-gray-400" />
                          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1">
                            {vehicle.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {formatCurrency(vehicle.fare / 2)}
                          </p>
                        </motion.button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Ready Button */}
              {selectedVehicle && benchUsers[0]?.selectedVehicleType && (
                <Card className="border-none shadow-xl">
                  <CardContent className="p-6">
                    <div className="text-center mb-6">
                      <div className="mb-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          Your Share
                        </p>
                        <p className="text-4xl font-bold text-primary-600">
                          {formatCurrency(estimatedFare / 2)}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          (50% split)
                        </p>
                      </div>
                    </div>

                    <Button
                      onClick={handleToggleReady}
                      className={`w-full ${isReady ? 'bg-green-600 hover:bg-green-700' : ''}`}
                      size="lg"
                    >
                      {isReady ? (
                        <>
                          <CheckCircle className="mr-2 h-5 w-5" />
                          Ready to Go!
                        </>
                      ) : (
                        'Mark as Ready'
                      )}
                    </Button>

                    {benchStatus === 'ready' && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="mt-4 text-center"
                      >
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Auto-booking in{' '}
                          <span className="font-bold text-primary-600 text-lg">
                            {timer}
                          </span>{' '}
                          seconds
                        </p>
                      </motion.div>
                    )}
                  </CardContent>
                </Card>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}