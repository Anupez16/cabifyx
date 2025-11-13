'use client';

import React from 'react';
import { Card, CardContent } from './ui/card';
import { VehicleType } from '@/types';
import { Car, Bike } from 'lucide-react';
import { motion } from 'framer-motion';
import { calculateFare, calculateETA, formatCurrency } from '@/lib/utils';

interface VehicleOption {
  type: VehicleType;
  name: string;
  icon: React.ReactNode;
  capacity: string;
  description: string;
}

interface VehicleSelectionProps {
  distance: number;
  selectedVehicle: VehicleType | null;
  onVehicleSelect: (vehicle: VehicleType) => void;
}

export default function VehicleSelection({
  distance,
  selectedVehicle,
  onVehicleSelect,
}: VehicleSelectionProps) {
  const vehicles: VehicleOption[] = [
    {
      type: VehicleType.CAR,
      name: 'Car',
      icon: <Car className="h-8 w-8" />,
      capacity: '4 seats',
      description: 'Comfortable sedan for smooth rides',
    },
    {
      type: VehicleType.AUTO,
      name: 'Auto',
      icon: (
        <svg className="h-8 w-8" viewBox="0 0 24 24" fill="currentColor">
          <path d="M20,8h-3V4H3C1.9,4,1,4.9,1,6v12c0,1.1,0.9,2,2,2h1c0,1.66,1.34,3,3,3s3-1.34,3-3h6c0,1.66,1.34,3,3,3s3-1.34,3-3h1c1.1,0,2-0.9,2-2V12C23,9.79,21.21,8,20,8z M7,20c-0.55,0-1-0.45-1-1s0.45-1,1-1s1,0.45,1,1S7.55,20,7,20z M19,20c-0.55,0-1-0.45-1-1s0.45-1,1-1s1,0.45,1,1S19.55,20,19,20z M20,11l1.54,3H17V11H20z" />
        </svg>
      ),
      capacity: '3 seats',
      description: 'Quick and affordable city rides',
    },
    {
      type: VehicleType.BIKE,
      name: 'Bike',
      icon: <Bike className="h-8 w-8" />,
      capacity: '1 seat',
      description: 'Fast travel through traffic',
    },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
        Select Your Vehicle
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {vehicles.map((vehicle, index) => {
          const fare = calculateFare(distance, vehicle.type);
          const eta = calculateETA(distance, vehicle.type);
          const isSelected = selectedVehicle === vehicle.type;

          return (
            <motion.div
              key={vehicle.type}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card
                onClick={() => onVehicleSelect(vehicle.type)}
                className={`cursor-pointer border-2 transition-all ${
                  isSelected
                    ? 'border-primary-600 bg-primary-50 shadow-xl dark:bg-primary-950'
                    : 'border-gray-200 hover:border-primary-300 hover:shadow-lg dark:border-gray-800'
                }`}
              >
                <CardContent className="p-6">
                  <div
                    className={`mb-4 flex h-16 w-16 items-center justify-center rounded-2xl transition-all ${
                      isSelected
                        ? 'bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-lg scale-110'
                        : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                    }`}
                  >
                    {vehicle.icon}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        {vehicle.name}
                      </h4>
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-600 text-white"
                        >
                          ✓
                        </motion.div>
                      )}
                    </div>

                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {vehicle.capacity} • {vehicle.description}
                    </p>

                    <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Estimated Fare
                          </p>
                          <p className="text-xl font-bold text-gray-900 dark:text-gray-100">
                            {formatCurrency(fare)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500 dark:text-gray-400">ETA</p>
                          <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                            {eta} min
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}