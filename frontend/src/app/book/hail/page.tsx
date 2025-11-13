'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useRideStore } from '@/store/useRideStore';
import Layout from '@/components/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  MapPin, 
  User, 
  Phone, 
  Star, 
  Navigation,
  Clock,
  DollarSign,
  CheckCircle,
  Loader2,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import { bookRide, assignDriver } from '@/lib/api';
import { RideStatus, RideType } from '@/types';
import { formatCurrency } from '@/lib/utils';

export default function HailBookingPage() {
  const router = useRouter();
  const {
    user,
    token,
    pickupLocation,
    dropLocation,
    selectedVehicleType,
    setCurrentRide,
  } = useRideStore();

  const [bookingStatus, setBookingStatus] = useState<'booking' | 'searching' | 'assigned'>('booking');
  const [rideId, setRideId] = useState<string | null>(null);
  const [driver, setDriver] = useState<any>(null);
  const [estimatedFare, setEstimatedFare] = useState(0);
  const [estimatedTime, setEstimatedTime] = useState(0);

  useEffect(() => {
    if (!token || !pickupLocation || !dropLocation || !selectedVehicleType) {
      toast.error('Missing booking information');
      router.push('/book');
      return;
    }

    handleBookRide();
  }, []);

  const handleBookRide = async () => {
    if (!pickupLocation || !dropLocation || !selectedVehicleType || !token) return;

    setBookingStatus('booking');

    try {
      // Step 1: Book the ride
      const response = await bookRide(
        {
          pickupLocation,
          dropLocation,
          vehicleType: selectedVehicleType,
          rideType: RideType.HAIL,
        },
        token
      );

      if (response.success && response.data) {
        setRideId(response.data.id);
        setEstimatedFare(response.data.fare);
        setEstimatedTime(response.data.estimatedTime);
        setCurrentRide(response.data);
        
        toast.success('Ride booked successfully! 🎉');
        
        // Step 2: Search for driver
        setTimeout(() => {
          handleSearchDriver(response.data.id);
        }, 1500);
      } else {
        toast.error(response.message || 'Failed to book ride');
        router.push('/book');
      }
    } catch (error) {
      console.error('Booking error:', error);
      toast.error('An error occurred while booking');
      router.push('/book');
    }
  };

  const handleSearchDriver = async (id: string) => {
    setBookingStatus('searching');
    toast.info('Searching for nearby drivers... 🔍');

    try {
      // Simulate driver search (2-4 seconds)
      const response = await assignDriver(id);

      if (response.success && response.data) {
        setDriver(response.data.driver);
        setBookingStatus('assigned');
        
        toast.success(`Driver ${response.data.driver?.name} assigned! 🚗`);
        
        // Redirect to ride tracker after 2 seconds
        setTimeout(() => {
          router.push(`/ride/${id}`);
        }, 2000);
      } else {
        toast.error('No drivers available at the moment');
        setTimeout(() => router.push('/book'), 2000);
      }
    } catch (error) {
      console.error('Driver assignment error:', error);
      toast.error('Failed to assign driver');
      setTimeout(() => router.push('/book'), 2000);
    }
  };

  const handleCancelBooking = () => {
    if (confirm('Are you sure you want to cancel this booking?')) {
      toast.info('Booking cancelled');
      router.push('/book');
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-2xl">
        <AnimatePresence mode="wait">
          {/* Booking Stage */}
          {bookingStatus === 'booking' && (
            <motion.div
              key="booking"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center py-12"
            >
              <div className="mb-8">
                <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center">
                  <Loader2 className="h-24 w-24 animate-spin text-primary-600" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                  Confirming Your Ride
                </h2>
                <p className="text-lg text-gray-600 dark:text-gray-400">
                  Please wait while we process your booking...
                </p>
              </div>
            </motion.div>
          )}

          {/* Searching for Driver Stage */}
          {bookingStatus === 'searching' && (
            <motion.div
              key="searching"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="border-none shadow-2xl">
                <CardContent className="p-8">
                  <div className="text-center mb-8">
                    <motion.div
                      animate={{
                        scale: [1, 1.2, 1],
                        rotate: [0, 360],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 shadow-xl"
                    >
                      <Navigation className="h-12 w-12 text-white" />
                    </motion.div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                      Finding Your Driver
                    </h2>
                    <p className="text-lg text-gray-600 dark:text-gray-400">
                      Searching for the best driver near you...
                    </p>
                  </div>

                  {/* Booking Details */}
                  <div className="space-y-4 mb-8">
                    <div className="flex items-start space-x-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500 flex-shrink-0">
                        <MapPin className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Pickup</p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                          {pickupLocation?.address}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500 flex-shrink-0">
                        <MapPin className="h-5 w-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Drop</p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                          {dropLocation?.address}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-primary-50 dark:bg-primary-950 text-center">
                        <DollarSign className="h-6 w-6 text-primary-600 mx-auto mb-2" />
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Fare</p>
                        <p className="text-xl font-bold text-primary-600">
                          {formatCurrency(estimatedFare)}
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-secondary-50 dark:bg-secondary-950 text-center">
                        <Clock className="h-6 w-6 text-secondary-600 mx-auto mb-2" />
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">ETA</p>
                        <p className="text-xl font-bold text-secondary-600">
                          {estimatedTime} min
                        </p>
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="destructive"
                    onClick={handleCancelBooking}
                    className="w-full"
                  >
                    Cancel Booking
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Driver Assigned Stage */}
          {bookingStatus === 'assigned' && driver && (
            <motion.div
              key="assigned"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <Card className="border-none shadow-2xl overflow-hidden">
                {/* Success Banner */}
                <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 text-white text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  >
                    <CheckCircle className="h-16 w-16 mx-auto mb-3" />
                  </motion.div>
                  <h2 className="text-2xl font-bold mb-1">Driver Assigned!</h2>
                  <p className="text-green-100">Your driver is on the way</p>
                </div>

                <CardContent className="p-8">
                  {/* Driver Info */}
                  <div className="mb-8">
                    <div className="flex items-center space-x-4 mb-6">
                      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-3xl font-bold text-white shadow-lg flex-shrink-0">
                        {driver.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                          {driver.name}
                        </h3>
                        <div className="flex items-center space-x-3 text-sm text-gray-600 dark:text-gray-400">
                          <div className="flex items-center">
                            <Star className="h-4 w-4 text-yellow-400 mr-1 fill-current" />
                            <span className="font-semibold">{driver.rating}</span>
                          </div>
                          <span>•</span>
                          <span>{driver.totalRides} rides</span>
                        </div>
                      </div>
                    </div>

                    {/* Vehicle Info */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Vehicle</p>
                        <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                          {driver.vehicleType}
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Number</p>
                        <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                          {driver.vehicleNumber}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Contact Actions */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <Button variant="outline" className="w-full">
                      <Phone className="h-4 w-4 mr-2" />
                      Call Driver
                    </Button>
                    <Button variant="outline" className="w-full">
                      <User className="h-4 w-4 mr-2" />
                      Message
                    </Button>
                  </div>

                  {/* Arrival Info */}
                  <div className="text-center p-6 rounded-2xl bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-950 dark:to-primary-900">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Arriving in
                    </p>
                    <motion.p
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="text-4xl font-bold text-primary-600 mb-2"
                    >
                      5 min
                    </motion.p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Redirecting to ride tracker...
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}