'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useRideStore } from '@/store/useRideStore';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calendar,
  Download,
  Wallet,
  Clock,
  Car,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { formatCurrency } from '@/lib/utils';

export default function DriverEarningsPage() {
  const router = useRouter();
  const { user, token } = useRideStore();
  
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month' | 'year'>('week');

  useEffect(() => {
    if (!token || user?.role !== 'DRIVER') {
      toast.error('Access denied');
      router.push('/');
    }
  }, [token, user, router]);

  // Mock earnings data
  const earnings = {
    today: {
      total: 1250,
      rides: 8,
      hours: 6.5,
      avgPerRide: 156.25,
      change: 12.5,
    },
    week: {
      total: 6780,
      rides: 45,
      hours: 42,
      avgPerRide: 150.67,
      change: 8.3,
    },
    month: {
      total: 28950,
      rides: 186,
      hours: 168,
      avgPerRide: 155.65,
      change: -3.2,
    },
    year: {
      total: 342600,
      rides: 2234,
      hours: 2016,
      avgPerRide: 153.34,
      change: 15.7,
    },
  };

  const currentData = earnings[selectedPeriod];

  // Mock daily earnings for chart
  const dailyEarnings = [
    { day: 'Mon', amount: 890 },
    { day: 'Tue', amount: 1050 },
    { day: 'Wed', amount: 920 },
    { day: 'Thu', amount: 1180 },
    { day: 'Fri', amount: 1250 },
    { day: 'Sat', amount: 1320 },
    { day: 'Sun', amount: 1170 },
  ];

  const maxEarning = Math.max(...dailyEarnings.map(d => d.amount));

  const handleWithdraw = () => {
    toast.success('Withdrawal request submitted! Funds will be transferred within 24 hours.');
  };

  const handleDownloadReport = () => {
    toast.success('Downloading earnings report...');
  };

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
                Earnings
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Track your income and performance
              </p>
            </div>
          </div>
          <Button variant="outline" onClick={handleDownloadReport}>
            <Download className="h-4 w-4 mr-2" />
            Download Report
          </Button>
        </motion.div>

        {/* Period Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex space-x-2"
        >
          {(['today', 'week', 'month', 'year'] as const).map((period) => (
            <Button
              key={period}
              variant={selectedPeriod === period ? 'default' : 'outline'}
              onClick={() => setSelectedPeriod(period)}
              size="sm"
              className="capitalize"
            >
              {period}
            </Button>
          ))}
        </motion.div>

        {/* Main Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <Card className="border-none shadow-xl bg-gradient-to-br from-green-600 to-green-800 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="h-8 w-8" />
                <div className={`flex items-center text-sm ${
                  currentData.change >= 0 ? 'text-green-100' : 'text-red-300'
                }`}>
                  {currentData.change >= 0 ? (
                    <TrendingUp className="h-4 w-4 mr-1" />
                  ) : (
                    <TrendingDown className="h-4 w-4 mr-1" />
                  )}
                  {Math.abs(currentData.change)}%
                </div>
              </div>
              <p className="text-4xl font-bold mb-1">
                {formatCurrency(currentData.total)}
              </p>
              <p className="text-sm opacity-90">Total Earnings</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Car className="h-8 w-8 text-primary-600" />
              </div>
              <p className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                {currentData.rides}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Rides</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Clock className="h-8 w-8 text-secondary-600" />
              </div>
              <p className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                {currentData.hours}h
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Hours Online</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
              <p className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                {formatCurrency(currentData.avgPerRide)}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Avg per Ride</p>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Earnings Chart */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <CardTitle>Daily Earnings (This Week)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {dailyEarnings.map((item, index) => (
                      <div key={item.day} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-gray-700 dark:text-gray-300">
                            {item.day}
                          </span>
                          <span className="font-bold text-gray-900 dark:text-gray-100">
                            {formatCurrency(item.amount)}
                          </span>
                        </div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(item.amount / maxEarning) * 100}%` }}
                            transition={{ delay: 0.4 + index * 0.1, duration: 0.5 }}
                            className="h-full bg-gradient-to-r from-primary-500 to-primary-600"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Wallet & Withdraw */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="border-none shadow-xl bg-gradient-to-br from-primary-600 to-primary-800 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Wallet className="h-8 w-8" />
                    <span className="text-sm opacity-90">Available Balance</span>
                  </div>
                  <h2 className="text-4xl font-bold mb-6">
                    {formatCurrency(15680)}
                  </h2>
                  <Button
                    onClick={handleWithdraw}
                    className="w-full bg-white text-primary-700 hover:bg-gray-100"
                  >
                    Withdraw Funds
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <CardTitle>Performance</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Hourly Rate
                    </span>
                    <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                      {formatCurrency(currentData.total / currentData.hours)}/hr
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Online Time
                    </span>
                    <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                      {currentData.hours}h
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Rides/Hour
                    </span>
                    <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                      {(currentData.rides / currentData.hours).toFixed(1)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}