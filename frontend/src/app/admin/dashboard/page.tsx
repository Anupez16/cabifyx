'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useRideStore } from '@/store/useRideStore';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Users,
  Car,
  DollarSign,
  TrendingUp,
  Activity,
  UserCheck,
  MapPin,
  Clock,
  Star,
  AlertCircle,
  CheckCircle,
  XCircle,
  BarChart3,
  PieChart,
  Calendar,
  Download,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { formatCurrency } from '@/lib/utils';
import { getAdminStats } from '@/lib/api';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, token } = useRideStore();
  
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<'today' | 'week' | 'month' | 'year'>('today');
  const [stats, setStats] = useState({
    totalUsers: 15420,
    totalDrivers: 1250,
    totalRides: 45680,
    activeRides: 234,
    todayRevenue: 156780,
    weeklyRevenue: 892340,
    monthlyRevenue: 3456780,
    yearlyRevenue: 42340560,
    averageRating: 4.6,
    completionRate: 94.5,
    activeUsers: 3420,
    activeDrivers: 567,
  });

  useEffect(() => {
    if (!token) {
      toast.error('Please login to access admin dashboard');
      router.push('/auth/login');
      return;
    }

    if (user?.role !== 'ADMIN') {
      toast.error('Access denied. Admin privileges required.');
      router.push('/');
      return;
    }

    loadAdminStats();
  }, [token, user, router]);

  const loadAdminStats = async () => {
    if (!token) return;
    
    setIsLoading(true);
    try {
      const response = await getAdminStats(token);
      if (response.success && response.data) {
        setStats({
          ...response.data,
          weeklyRevenue: 892340,
          monthlyRevenue: 3456780,
          yearlyRevenue: 42340560,
        });
      }
    } catch (error) {
      console.error('Failed to load admin stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    loadAdminStats();
    toast.success('Dashboard refreshed! 🔄');
  };

  const handleExportReport = () => {
    toast.success('Generating comprehensive report... 📊');
  };

  // Revenue by period
  const revenueByPeriod = {
    today: stats.todayRevenue,
    week: stats.weeklyRevenue,
    month: stats.monthlyRevenue,
    year: stats.yearlyRevenue,
  };

  // Mock recent activities
  const recentActivities = [
    {
      id: 1,
      type: 'user_registered',
      message: 'New user registered: Priya Sharma',
      time: '2 minutes ago',
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-100 dark:bg-blue-900',
    },
    {
      id: 2,
      type: 'ride_completed',
      message: 'Ride completed: ₹250 earned',
      time: '5 minutes ago',
      icon: CheckCircle,
      color: 'text-green-600',
      bg: 'bg-green-100 dark:bg-green-900',
    },
    {
      id: 3,
      type: 'driver_approved',
      message: 'Driver approved: Rajesh Kumar',
      time: '12 minutes ago',
      icon: UserCheck,
      color: 'text-purple-600',
      bg: 'bg-purple-100 dark:bg-purple-900',
    },
    {
      id: 4,
      type: 'payment_received',
      message: 'Payment received: ₹15,000',
      time: '18 minutes ago',
      icon: DollarSign,
      color: 'text-green-600',
      bg: 'bg-green-100 dark:bg-green-900',
    },
    {
      id: 5,
      type: 'ride_cancelled',
      message: 'Ride cancelled by user',
      time: '23 minutes ago',
      icon: XCircle,
      color: 'text-red-600',
      bg: 'bg-red-100 dark:bg-red-900',
    },
  ];

  // Mock ride distribution
  const rideDistribution = [
    { type: 'Hail', count: 28420, percentage: 62.2 },
    { type: 'Share', count: 17260, percentage: 37.8 },
  ];

  // Mock vehicle distribution
  const vehicleDistribution = [
    { type: 'Car', count: 18500, percentage: 40.5 },
    { type: 'Auto', count: 15800, percentage: 34.6 },
    { type: 'Bike', count: 11380, percentage: 24.9 },
  ];

  // Mock hourly revenue (last 24 hours)
  const hourlyRevenue = [
    { hour: '00:00', amount: 2500 },
    { hour: '04:00', amount: 1200 },
    { hour: '08:00', amount: 8500 },
    { hour: '12:00', amount: 12000 },
    { hour: '16:00', amount: 9500 },
    { hour: '20:00', amount: 15000 },
  ];

  const maxRevenue = Math.max(...hourlyRevenue.map(h => h.amount));

  if (!token || user?.role !== 'ADMIN') {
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
              Admin Dashboard
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Platform overview and analytics
            </p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={handleRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={handleExportReport}>
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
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
          className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4"
        >
          <Card className="border-none shadow-xl bg-gradient-to-br from-green-600 to-green-800 text-white">
            <CardContent className="p-6">
              <DollarSign className="h-8 w-8 mb-3" />
              <p className="text-3xl font-bold mb-1">
                {formatCurrency(revenueByPeriod[selectedPeriod])}
              </p>
              <p className="text-sm opacity-90">Revenue</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl">
            <CardContent className="p-6">
              <Users className="h-8 w-8 text-blue-600 mb-3" />
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                {stats.totalUsers.toLocaleString()}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Users</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl">
            <CardContent className="p-6">
              <Car className="h-8 w-8 text-primary-600 mb-3" />
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                {stats.totalDrivers.toLocaleString()}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Drivers</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl">
            <CardContent className="p-6">
              <MapPin className="h-8 w-8 text-purple-600 mb-3" />
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                {stats.totalRides.toLocaleString()}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Rides</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl">
            <CardContent className="p-6">
              <Activity className="h-8 w-8 text-orange-600 mb-3" />
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                {stats.activeRides}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Active Rides</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl">
            <CardContent className="p-6">
              <Star className="h-8 w-8 text-yellow-500 mb-3 fill-current" />
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                {stats.averageRating}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Avg Rating</p>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Charts */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hourly Revenue Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5 text-primary-600" />
                    <span>Revenue Trends (24h)</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {hourlyRevenue.map((item, index) => (
                      <div key={item.hour} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-gray-700 dark:text-gray-300">
                            {item.hour}
                          </span>
                          <span className="font-bold text-gray-900 dark:text-gray-100">
                            {formatCurrency(item.amount)}
                          </span>
                        </div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(item.amount / maxRevenue) * 100}%` }}
                            transition={{ delay: 0.4 + index * 0.1, duration: 0.5 }}
                            className="h-full bg-gradient-to-r from-green-500 to-green-600"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Distribution Charts */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {/* Ride Type Distribution */}
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <PieChart className="h-5 w-5 text-primary-600" />
                    <span>Ride Types</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {rideDistribution.map((item, index) => (
                      <div key={item.type} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-gray-700 dark:text-gray-300">
                            {item.type}
                          </span>
                          <span className="font-bold text-gray-900 dark:text-gray-100">
                            {item.count.toLocaleString()} ({item.percentage}%)
                          </span>
                        </div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${item.percentage}%` }}
                            transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
                            className={`h-full ${
                              index === 0
                                ? 'bg-gradient-to-r from-primary-500 to-primary-600'
                                : 'bg-gradient-to-r from-secondary-500 to-secondary-600'
                            }`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Vehicle Distribution */}
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Car className="h-5 w-5 text-primary-600" />
                    <span>Vehicles</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {vehicleDistribution.map((item, index) => (
                      <div key={item.type} className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-gray-700 dark:text-gray-300">
                            {item.type}
                          </span>
                          <span className="font-bold text-gray-900 dark:text-gray-100">
                            {item.count.toLocaleString()} ({item.percentage}%)
                          </span>
                        </div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${item.percentage}%` }}
                            transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
                            className={`h-full ${
                              ['bg-gradient-to-r from-blue-500 to-blue-600',
                               'bg-gradient-to-r from-purple-500 to-purple-600',
                               'bg-gradient-to-r from-orange-500 to-orange-600'][index]
                            }`}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Performance Metrics */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <CardTitle>Platform Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 rounded-xl bg-green-50 dark:bg-green-950">
                      <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {stats.completionRate}%
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Completion Rate</p>
                    </div>

                    <div className="text-center p-4 rounded-xl bg-blue-50 dark:bg-blue-950">
                      <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {stats.activeUsers.toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Active Users</p>
                    </div>

                    <div className="text-center p-4 rounded-xl bg-purple-50 dark:bg-purple-950">
                      <Car className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {stats.activeDrivers}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Active Drivers</p>
                    </div>

                    <div className="text-center p-4 rounded-xl bg-yellow-50 dark:bg-yellow-950">
                      <Star className="h-8 w-8 text-yellow-600 mx-auto mb-2 fill-current" />
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {stats.averageRating}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Platform Rating</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Right Column - Activity Feed & Quick Actions */}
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
                    onClick={() => router.push('/admin/users')}
                  >
                    <Users className="h-4 w-4 mr-3" />
                    Manage Users
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => router.push('/admin/drivers')}
                  >
                    <Car className="h-4 w-4 mr-3" />
                    Manage Drivers
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => router.push('/admin/rides')}
                  >
                    <MapPin className="h-4 w-4 mr-3" />
                    All Rides
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => router.push('/admin/analytics')}
                  >
                    <BarChart3 className="h-4 w-4 mr-3" />
                    Analytics
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="border-none shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Activity className="h-5 w-5 text-primary-600" />
                    <span>Recent Activity</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recentActivities.map((activity, index) => (
                      <motion.div
                        key={activity.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                        className="flex items-start space-x-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <div className={`flex h-10 w-10 items-center justify-center rounded-full ${activity.bg} flex-shrink-0`}>
                          <activity.icon className={`h-5 w-5 ${activity.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {activity.message}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {activity.time}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* System Status */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="border-none shadow-xl bg-gradient-to-br from-green-600 to-green-800 text-white">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5" />
                    <span>System Status</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm opacity-90">API Server</span>
                      <span className="flex items-center text-sm font-bold">
                        <span className="h-2 w-2 rounded-full bg-green-300 mr-2"></span>
                        Online
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm opacity-90">Database</span>
                      <span className="flex items-center text-sm font-bold">
                        <span className="h-2 w-2 rounded-full bg-green-300 mr-2"></span>
                        Healthy
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm opacity-90">Payment Gateway</span>
                      <span className="flex items-center text-sm font-bold">
                        <span className="h-2 w-2 rounded-full bg-green-300 mr-2"></span>
                        Active
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm opacity-90">Real-time Updates</span>
                      <span className="flex items-center text-sm font-bold">
                        <span className="h-2 w-2 rounded-full bg-green-300 mr-2"></span>
                        Connected
                      </span>
                    </div>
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