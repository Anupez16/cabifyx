'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useRideStore } from '@/store/useRideStore';
import Layout from '@/components/Layout';
import LocationInput from '@/components/LocationInput';
import VehicleSelection from '@/components/VehicleSelection';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Navigation, ArrowRight, Users, Car } from 'lucide-react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { RideType, VehicleType, Location } from '@/types';
import { calculateDistance, calculateFare, calculateETA } from '@/lib/utils';

export default function BookingPage() {
  const router = useRouter();
  const { 
    user, 
    token, 
    pickupLocation, 
    dropLocation, 
    selectedRideType,
    selectedVehicleType,
    setPickupLocation, 
    setDropLocation,
    setSelectedRideType,
    setSelectedVehicleType,
  } = useRideStore();

  const [step, setStep] = useState(1);
  const [distance, setDistance] = useState(0);
  const [estimatedFare, setEstimatedFare] = useState(0);
  const [estimatedTime, setEstimatedTime] = useState(0);

  // Redirect if not logged in
  useEffect(() => {
    if (!token) {
      toast.error('Please login to book a ride');
      router.push('/auth/login');
    }
  }, [token, router]);

  // Calculate distance and fare when locations change
  useEffect(() => {
    if (pickupLocation && dropLocation && selectedVehicleType) {
      const dist = calculateDistance(
        pickupLocation.latitude,
        pickupLocation.longitude,
        dropLocation.latitude,
        dropLocation.longitude
      );
      setDistance(dist);

      const fare = calculateFare(dist, selectedVehicleType);
      setEstimatedFare(fare);

      const time = calculateETA(dist, selectedVehicleType);
      setEstimatedTime(time);
    }
  }, [pickupLocation, dropLocation, selectedVehicleType]);

  const handleLocationSubmit = () => {
    if (!pickupLocation) {
      toast.error('Please select pickup location');
      return;
    }
    if (!dropLocation) {
      toast.error('Please select drop location');
      return;
    }
    
    setStep(2);
  };

  const handleRideTypeSelect = (type: RideType) => {
    setSelectedRideType(type);
    setStep(3);
  };

  const handleVehicleSelect = (vehicle: VehicleType) => {
    setSelectedVehicleType(vehicle);
  };

  const handleBookRide = () => {
    if (!selectedRideType) {
      toast.error('Please select a ride type');
      return;
    }
    if (!selectedVehicleType) {
      toast.error('Please select a vehicle');
      return;
    }

    // Navigate to appropriate flow
    if (selectedRideType === RideType.HAIL) {
      router.push('/book/hail');
    } else {
      router.push('/book/share');
    }
  };

  if (!token) {
    return null;
  }

  return (
    <Layout>
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Book Your Ride
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Choose your destination and ride preference
          </p>
        </motion.div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center space-x-4">
          {[
            { num: 1, label: 'Location' },
            { num: 2, label: 'Ride Type' },
            { num: 3, label: 'Vehicle' },
          ].map((item, index) => (
            <React.Fragment key={item.num}>
              <div className="flex items-center">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full font-bold transition-all ${
                    step >= item.num
                      ? 'bg-primary-600 text-white shadow-lg scale-110'
                      : 'bg-gray-200 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                  }`}
                >
                  {item.num}
                </div>
                <span
                  className={`ml-2 hidden sm:block text-sm font-medium ${
                    step >= item.num
                      ? 'text-primary-600 dark:text-primary-400'
                      : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {item.label}
                </span>
              </div>
              {index < 2 && (
                <div
                  className={`h-1 w-12 rounded-full transition-all ${
                    step > item.num
                      ? 'bg-primary-600'
                      : 'bg-gray-200 dark:bg-gray-800'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step 1: Location Input */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="h-6 w-6 text-primary-600" />
                  <span>Enter Your Locations</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <LocationInput
                  label="Pickup Location"
                  placeholder="Enter pickup address"
                  value={pickupLocation?.address || ''}
                  onChange={(location) => setPickupLocation(location)}
                  icon={<Navigation className="h-5 w-5 text-green-500" />}
                />

                <LocationInput
                  label="Drop Location"
                  placeholder="Enter drop address"
                  value={dropLocation?.address || ''}
                  onChange={(location) => setDropLocation(location)}
                  icon={<MapPin className="h-5 w-5 text-red-500" />}
                />

                {pickupLocation && dropLocation && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl bg-primary-50 p-4 dark:bg-primary-950"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Estimated Distance
                        </p>
                        <p className="text-2xl font-bold text-primary-600">
                          {distance.toFixed(1)} km
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                <Button
                  onClick={handleLocationSubmit}
                  className="w-full"
                  size="lg"
                  disabled={!pickupLocation || !dropLocation}
                >
                  Continue
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Step 2: Ride Type Selection */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="border-none shadow-xl">
              <CardHeader>
                <CardTitle>Choose Ride Type</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Cab Hail Option */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleRideTypeSelect(RideType.HAIL)}
                  className={`cursor-pointer rounded-2xl border-2 p-6 transition-all ${
                    selectedRideType === RideType.HAIL
                      ? 'border-primary-600 bg-primary-50 dark:bg-primary-950'
                      : 'border-gray-200 hover:border-primary-300 dark:border-gray-800'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-lg">
                      <Car className="h-7 w-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                        Cab Hail
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        Book a private cab just for you. Enjoy a personal and comfortable ride.
                      </p>
                      <div className="flex items-center space-x-4 text-sm">
                        <span className="flex items-center text-green-600 dark:text-green-400">
                          <span className="mr-1">✓</span> Private ride
                        </span>
                        <span className="flex items-center text-green-600 dark:text-green-400">
                          <span className="mr-1">✓</span> Instant booking
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Cab Share Option */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleRideTypeSelect(RideType.SHARE)}
                  className={`cursor-pointer rounded-2xl border-2 p-6 transition-all ${
                    selectedRideType === RideType.SHARE
                      ? 'border-secondary-600 bg-secondary-50 dark:bg-secondary-950'
                      : 'border-gray-200 hover:border-secondary-300 dark:border-gray-800'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-secondary-500 to-secondary-700 shadow-lg">
                      <Users className="h-7 w-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                        Cab Share
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        Share your ride with others going the same way. Save up to 50% on fares!
                      </p>
                      <div className="flex items-center space-x-4 text-sm">
                        <span className="flex items-center text-green-600 dark:text-green-400">
                          <span className="mr-1">✓</span> Up to 50% cheaper
                        </span>
                        <span className="flex items-center text-green-600 dark:text-green-400">
                          <span className="mr-1">✓</span> Eco-friendly
                        </span>
                        <span className="flex items-center text-green-600 dark:text-green-400">
                          <span className="mr-1">✓</span> Meet new people
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>

                <div className="flex space-x-3">
                  <Button
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="flex-1"
                  >
                    Back
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Step 3: Vehicle Selection */}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <VehicleSelection
              distance={distance}
              selectedVehicle={selectedVehicleType}
              onVehicleSelect={handleVehicleSelect}
            />

            {selectedVehicleType && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6"
              >
                <Card className="border-none shadow-xl bg-gradient-to-br from-primary-600 to-primary-800 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-sm text-primary-100">Estimated Fare</p>
                        <p className="text-4xl font-bold">₹{estimatedFare.toFixed(0)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-primary-100">Estimated Time</p>
                        <p className="text-2xl font-bold">{estimatedTime} min</p>
                      </div>
                    </div>

                    <div className="flex space-x-3">
                      <Button
                        variant="outline"
                        onClick={() => setStep(2)}
                        className="flex-1 border-white text-white hover:bg-white/10"
                      >
                        Back
                      </Button>
                      <Button
                        onClick={handleBookRide}
                        className="flex-1 bg-white text-primary-700 hover:bg-gray-100"
                        size="lg"
                      >
                        Confirm Booking
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>
    </Layout>
  );
}