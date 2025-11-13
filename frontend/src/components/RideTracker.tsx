'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { 
  MapPin, 
  Navigation, 
  Phone, 
  MessageSquare,
  Star,
  Clock,
  User,
  CheckCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { RideStatus } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface RideTrackerProps {
  ride: any;
  driver: any;
}

export default function RideTracker({ ride, driver }: RideTrackerProps) {
  const [rideStatus, setRideStatus] = useState<RideStatus>(ride.status);
  const [eta, setEta] = useState(5);

  // Simulate ride progression
  useEffect(() => {
    const statusFlow = [
      { status: RideStatus.DRIVER_ASSIGNED, delay: 0 },
      { status: RideStatus.PICKED_UP, delay: 5000 },
      { status: RideStatus.IN_PROGRESS, delay: 10000 },
      { status: RideStatus.COMPLETED, delay: 20000 },
    ];

    statusFlow.forEach(({ status, delay }) => {
      setTimeout(() => {
        setRideStatus(status);
      }, delay);
    });
  }, []);

  // ETA countdown
  useEffect(() => {
    if (rideStatus === RideStatus.DRIVER_ASSIGNED && eta > 0) {
      const interval = setInterval(() => {
        setEta((prev) => Math.max(0, prev - 1));
      }, 60000); // Update every minute

      return () => clearInterval(interval);
    }
  }, [rideStatus, eta]);

  const getStatusInfo = () => {
    switch (rideStatus) {
      case RideStatus.DRIVER_ASSIGNED:
        return {
          title: 'Driver is Coming',
          message: 'Your driver is on the way to pick you up',
          color: 'bg-blue-500',
        };
      case RideStatus.PICKED_UP:
        return {
          title: 'Driver Arrived',
          message: 'Please board the vehicle',
          color: 'bg-green-500',
        };
      case RideStatus.IN_PROGRESS:
        return {
          title: 'Ride in Progress',
          message: 'On your way to destination',
          color: 'bg-primary-500',
        };
      case RideStatus.COMPLETED:
        return {
          title: 'Ride Completed',
          message: 'Thank you for riding with us!',
          color: 'bg-green-500',
        };
      default:
        return {
          title: 'Processing',
          message: 'Please wait...',
          color: 'bg-gray-500',
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <div className="space-y-6">
      {/* Status Bar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`${statusInfo.color} text-white p-4 rounded-2xl shadow-lg`}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">{statusInfo.title}</h3>
            <p className="text-sm opacity-90">{statusInfo.message}</p>
          </div>
          {rideStatus === RideStatus.DRIVER_ASSIGNED && (
            <div className="text-right">
              <p className="text-2xl font-bold">{eta} min</p>
              <p className="text-xs opacity-75">ETA</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Map Placeholder */}
      <Card className="border-none shadow-xl overflow-hidden">
        <div className="h-64 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center relative">
          <motion.div
            animate={{
              y: [0, -10, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <Navigation className="h-16 w-16 text-primary-600" />
          </motion.div>
          <div className="absolute bottom-4 left-4 bg-white dark:bg-gray-800 px-3 py-2 rounded-lg shadow-lg">
            <p className="text-xs text-gray-600 dark:text-gray-400">Live Tracking</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {ride.distance?.toFixed(1)} km
            </p>
          </div>
        </div>
      </Card>

      {/* Driver Info */}
      {driver && (
        <Card className="border-none shadow-xl">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-2xl font-bold text-white shadow-lg flex-shrink-0">
                {driver.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                  {driver.name}
                </h3>
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center">
                    <Star className="h-4 w-4 text-yellow-400 mr-1 fill-current" />
                    <span className="font-semibold">{driver.rating}</span>
                  </div>
                  <span>•</span>
                  <span>{driver.vehicleType}</span>
                  <span>•</span>
                  <span className="font-semibold">{driver.vehicleNumber}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" size="sm">
                <Phone className="h-4 w-4 mr-2" />
                Call
              </Button>
              <Button variant="outline" size="sm">
                <MessageSquare className="h-4 w-4 mr-2" />
                Message
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Ride Details */}
      <Card className="border-none shadow-xl">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start space-x-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500 flex-shrink-0">
              <MapPin className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Pickup</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {ride.pickupLocation?.address}
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500 flex-shrink-0">
              <MapPin className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Drop</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {ride.dropLocation?.address}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Fare</span>
              <span className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {formatCurrency(ride.fare)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Completed State */}
      {rideStatus === RideStatus.COMPLETED && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Card className="border-none shadow-xl">
            <CardContent className="p-6 text-center">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Trip Completed!
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                We hope you had a great ride
              </p>
              <Button className="w-full mb-3">
                <Star className="h-4 w-4 mr-2" />
                Rate Your Driver
              </Button>
              <Button variant="outline" className="w-full">
                View Receipt
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}