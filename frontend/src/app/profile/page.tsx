'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRideStore } from '@/store/useRideStore';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  User,
  Mail,
  Phone,
  Wallet,
  History,
  Star,
  Edit,
  Camera,
  Plus,
  ArrowRight,
  TrendingUp,
  Clock,
  MapPin,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { formatCurrency, getInitials } from '@/lib/utils';
import { getUserProfile, getRideHistory } from '@/lib/api';
import { Ride, RideStatus } from '@/types';

export default function ProfilePage() {
  const router = useRouter();
  const { user, token, setUser } = useRideStore();
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [recentRides, setRecentRides] = useState<Ride[]>([]);
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  useEffect(() => {
    if (!token) {
      toast.error('Please login to view profile');
      router.push('/auth/login');
      return;
    }

    loadProfileData();
  }, [token, router]);

  const loadProfileData = async () => {
    if (!token) return;
    
    setIsLoading(true);
    try {
      // Load user profile
      const profileResponse = await getUserProfile(token);
      if (profileResponse.success && profileResponse.data) {
        setUser(profileResponse.data);
        setFormData({
          name: profileResponse.data.name,
          email: profileResponse.data.email,
          phone: profileResponse.data.phone,
        });
      }

      // Load recent rides
      const ridesResponse = await getRideHistory(token);
      if (ridesResponse.success && ridesResponse.data) {
        setRecentRides(ridesResponse.data.slice(0, 3)); // Get last 3 rides
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!formData.name || !formData.email || !formData.phone) {
      toast.error('Please fill all fields');
      return;
    }

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setUser({
      ...user!,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
    });
    
    setIsEditMode(false);
    toast.success('Profile updated successfully! 🎉');
  };

  const handleAddMoney = () => {
    // Navigate to wallet top-up page
    toast.info('Redirecting to wallet top-up...');
    // router.push('/wallet/topup');
  };

  const handleViewAllRides = () => {
    router.push('/profile/history');
  };

  if (!token || !user) {
    return null;
  }

  // Mock statistics
  const stats = {
    totalRides: 45,
    totalSpent: 3250,
    savedAmount: 890,
    averageRating: 4.8,
  };

  // Mock recent rides if empty
  const mockRecentRides: Ride[] = [
    {
      id: '1',
      userId: user.id,
      rideType: 'HAIL' as any,
      vehicleType: 'CAR' as any,
      pickupLocation: {
        address: 'Patia, Bhubaneswar',
        latitude: 20.3587,
        longitude: 85.8171,
      },
      dropLocation: {
        address: 'Jaydev Vihar, Bhubaneswar',
        latitude: 20.2846,
        longitude: 85.8282,
      },
      status: RideStatus.COMPLETED,
      fare: 150,
      distance: 8.5,
      estimatedTime: 20,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      rating: 5,
    },
    {
      id: '2',
      userId: user.id,
      rideType: 'SHARE' as any,
      vehicleType: 'AUTO' as any,
      pickupLocation: {
        address: 'Khandagiri, Bhubaneswar',
        latitude: 20.2677,
        longitude: 85.7794,
      },
      dropLocation: {
        address: 'Nayapalli, Bhubaneswar',
        latitude: 20.2927,
        longitude: 85.8121,
      },
      status: RideStatus.COMPLETED,
      fare: 65,
      distance: 5.2,
      estimatedTime: 15,
      createdAt: new Date(Date.now() - 259200000).toISOString(),
      rating: 4,
    },
    {
      id: '3',
      userId: user.id,
      rideType: 'HAIL' as any,
      vehicleType: 'BIKE' as any,
      pickupLocation: {
        address: 'Saheed Nagar, Bhubaneswar',
        latitude: 20.2995,
        longitude: 85.8450,
      },
      dropLocation: {
        address: 'Chandrasekharpur, Bhubaneswar',
        latitude: 20.3236,
        longitude: 85.8120,
      },
      status: RideStatus.COMPLETED,
      fare: 45,
      distance: 3.8,
      estimatedTime: 12,
      createdAt: new Date(Date.now() - 432000000).toISOString(),
      rating: 5,
    },
  ];

  const displayRides = recentRides.length > 0 ? recentRides : mockRecentRides;

  return (
    <Layout>
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            My Profile
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Manage your account and view your ride history
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Profile Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="border-none shadow-xl">
                <CardHeader className="border-b border-gray-200 dark:border-gray-800">
                  <div className="flex items-center justify-between">
                    <CardTitle>Personal Information</CardTitle>
                    {!isEditMode ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsEditMode(true)}
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                    ) : (
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setIsEditMode(false);
                            setFormData({
                              name: user.name,
                              email: user.email,
                              phone: user.phone,
                            });
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={handleSaveProfile}
                        >
                          Save
                        </Button>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-6 mb-6">
                    {/* Avatar */}
                    <div className="relative">
                      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-3xl font-bold text-white shadow-xl">
                        {getInitials(user.name)}
                      </div>
                      <button className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-white dark:bg-gray-800 shadow-lg border-2 border-gray-200 dark:border-gray-700 hover:scale-110 transition-transform">
                        <Camera className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>

                    {/* Name & Role */}
                    <div className="flex-1">
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                        {user.name}
                      </h2>
                      <div className="flex items-center space-x-2">
                        <span className="inline-flex items-center rounded-full bg-primary-100 dark:bg-primary-900 px-3 py-1 text-xs font-medium text-primary-700 dark:text-primary-300">
                          {user.role}
                        </span>
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                          <Star className="h-4 w-4 text-yellow-400 mr-1 fill-current" />
                          <span className="font-semibold">{user.rating || stats.averageRating}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Form Fields */}
                  <div className="space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Full Name
                      </label>
                      <Input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        disabled={!isEditMode}
                        icon={<User className="h-5 w-5" />}
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Email Address
                      </label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        disabled={!isEditMode}
                        icon={<Mail className="h-5 w-5" />}
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Phone Number
                      </label>
                      <Input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        disabled={!isEditMode}
                        icon={<Phone className="h-5 w-5" />}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Statistics Cards */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="border-none shadow-lg">
                  <CardContent className="p-4 text-center">
                    <History className="h-8 w-8 text-primary-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                      {stats.totalRides}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Total Rides</p>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-lg">
                  <CardContent className="p-4 text-center">
                    <Wallet className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                      {formatCurrency(stats.totalSpent)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Total Spent</p>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-lg">
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="h-8 w-8 text-secondary-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                      {formatCurrency(stats.savedAmount)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Saved</p>
                  </CardContent>
                </Card>

                <Card className="border-none shadow-lg">
                  <CardContent className="p-4 text-center">
                    <Star className="h-8 w-8 text-yellow-500 mx-auto mb-2 fill-current" />
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                      {stats.averageRating}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Rating</p>
                  </CardContent>
                </Card>
              </div>
            </motion.div>

            {/* Recent Rides */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="border-none shadow-xl">
                <CardHeader className="border-b border-gray-200 dark:border-gray-800">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <History className="h-5 w-5 text-primary-600" />
                      <span>Recent Rides</span>
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleViewAllRides}
                    >
                      View All
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {displayRides.map((ride, index) => (
                      <div
                        key={ride.id}
                        className="flex items-start space-x-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                        onClick={() => router.push(`/ride/${ride.id}`)}
                      >
                        <div className={`flex h-12 w-12 items-center justify-center rounded-full flex-shrink-0 ${
                          ride.rideType === 'HAIL'
                            ? 'bg-gradient-to-br from-primary-500 to-primary-700'
                            : 'bg-gradient-to-br from-secondary-500 to-secondary-700'
                        } text-white shadow-lg`}>
                          {ride.rideType === 'HAIL' ? (
                            <User className="h-6 w-6" />
                          ) : (
                            <History className="h-6 w-6" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                {ride.vehicleType}
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400">•</span>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {new Date(ride.createdAt).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </span>
                            </div>
                            <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                              {formatCurrency(ride.fare)}
                            </span>
                          </div>

                          <div className="space-y-1 mb-2">
                            <div className="flex items-start space-x-2">
                              <MapPin className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                              <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                                {ride.pickupLocation.address}
                              </p>
                            </div>
                            <div className="flex items-start space-x-2">
                              <MapPin className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                              <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                                {ride.dropLocation.address}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                              <Clock className="h-3 w-3" />
                              <span>{ride.distance.toFixed(1)} km</span>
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
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right Column - Wallet & Quick Actions */}
          <div className="space-y-6">
            {/* Wallet Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="border-none shadow-xl bg-gradient-to-br from-primary-600 to-primary-800 text-white overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Wallet className="h-8 w-8" />
                    <span className="text-sm opacity-90">Available Balance</span>
                  </div>
                  <h2 className="text-4xl font-bold mb-6">
                    {formatCurrency(user.walletBalance || 0)}
                  </h2>
                  <Button
                    onClick={handleAddMoney}
                    className="w-full bg-white text-primary-700 hover:bg-gray-100"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Money
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => router.push('/book')}
                  >
                    <History className="h-4 w-4 mr-3" />
                    Book a Ride
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => router.push('/profile/history')}
                  >
                    <Clock className="h-4 w-4 mr-3" />
                    Ride History
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => router.push('/settings')}
                  >
                    <User className="h-4 w-4 mr-3" />
                    Settings
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Member Since */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="border-none shadow-xl">
                <CardContent className="p-6 text-center">
                  <div className="mb-3">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-secondary-500 to-secondary-700 text-white shadow-lg">
                      <Star className="h-8 w-8 fill-current" />
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">
                    Member Since
                  </h3>
                  <p className="text-2xl font-bold text-secondary-600">
                    {new Date(user.createdAt).toLocaleDateString('en-US', {
                      month: 'long',
                      year: 'numeric',
                    })}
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