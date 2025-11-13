'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useRideStore } from '@/store/useRideStore';
import Layout from '@/components/Layout';
import RideTracker from '@/components/RideTracker';
import { toast } from 'react-toastify';
import { getRideById } from '@/lib/api';
import { Ride, RideStatus } from '@/types';

export default function RideDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const rideId = params.rideId as string;
  
  const { token, currentRide } = useRideStore();
  const [ride, setRide] = useState<Ride | null>(currentRide);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      toast.error('Please login to view ride details');
      router.push('/auth/login');
      return;
    }

    loadRideDetails();
  }, [rideId, token, router]);

  const loadRideDetails = async () => {
    if (!token) return;
    
    setIsLoading(true);
    try {
      // If we have currentRide with matching ID, use it
      if (currentRide && currentRide.id === rideId) {
        setRide(currentRide);
      } else {
        const response = await getRideById(rideId, token);
        if (response.success && response.data) {
          setRide(response.data);
        }
      }
    } catch (error) {
      console.error('Failed to load ride:', error);
      toast.error('Failed to load ride details');
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return null;
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="spinner mx-auto mb-4"></div>
            <p className="text-gray-500 dark:text-gray-400">Loading ride details...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!ride) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Ride Not Found
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              The ride you're looking for doesn't exist
            </p>
            <button
              onClick={() => router.back()}
              className="text-primary-600 hover:text-primary-700"
            >
              Go Back
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="mx-auto max-w-4xl">
        <RideTracker ride={ride} driver={ride.driver} />
      </div>
    </Layout>
  );
}