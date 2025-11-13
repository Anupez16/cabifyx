'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useRideStore } from '@/store/useRideStore';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  ArrowLeft,
  Car,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Star,
  Phone,
  Mail,
  MapPin,
  DollarSign,
  Activity,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { formatCurrency, getInitials } from '@/lib/utils';

export default function AdminDriversPage() {
  const router = useRouter();
  const { user, token } = useRideStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'offline' | 'busy'>('all');

  useEffect(() => {
    if (!token || user?.role !== 'ADMIN') {
      toast.error('Access denied');
      router.push('/');
    }
  }, [token, user, router]);

  // Mock drivers data
  const allDrivers = Array.from({ length: 30 }, (_, i) => ({
    id: `driver-${i + 1}`,
    name: ['Rajesh Kumar', 'Suresh Patel', 'Anil Sharma', 'Manoj Singh', 'Ramesh Verma'][i % 5],
    email: `driver${i + 1}@example.com`,
    phone: `+91 ${9000000000 + i}`,
    status: ['AVAILABLE', 'BUSY', 'OFFLINE'][i % 3] as any,
    vehicleType: ['CAR', 'AUTO', 'BIKE'][i % 3],
    vehicleNumber: `OD-01-AB-${1000 + i}`,
    rating: (4 + Math.random()).toFixed(1),
    totalRides: Math.floor(Math.random() * 500) + 50,
    todayEarnings: Math.floor(Math.random() * 2000) + 500,
    totalEarnings: Math.floor(Math.random() * 50000) + 10000,
    joinedAt: new Date(Date.now() - (i * 86400000 * Math.random() * 180)).toISOString(),
    lastActive: new Date(Date.now() - (Math.random() * 86400000)).toISOString(),
  }));

  const filteredDrivers = allDrivers.filter(d => {
    if (searchQuery && !d.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !d.email.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !d.vehicleNumber.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    if (filterStatus !== 'all' && d.status.toLowerCase() !== filterStatus) {
      return false;
    }
    return true;
  });

  const handleApproveDriver = (driverId: string) => {
    toast.success('Driver approved successfully');
  };

  const handleSuspendDriver = (driverId: string) => {
    toast.success('Driver suspended successfully');
  };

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
                Driver Management
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Manage all platform drivers
              </p>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <Car className="h-8 w-8 text-primary-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {allDrivers.length}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Total Drivers</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <Activity className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {allDrivers.filter(d => d.status === 'AVAILABLE').length}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Available</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <Clock className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {allDrivers.filter(d => d.status === 'BUSY').length}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Busy</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <XCircle className="h-8 w-8 text-gray-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {allDrivers.filter(d => d.status === 'OFFLINE').length}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Offline</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-none shadow-xl">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  placeholder="Search by name, email, or vehicle..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  icon={<Search className="h-5 w-5" />}
                />
                <div className="flex space-x-2">
                  {(['all', 'active', 'busy', 'offline'] as const).map((status) => (
                    <Button
                      key={status}
                      variant={filterStatus === status ? 'default' : 'outline'}
                      onClick={() => setFilterStatus(status)}
                      size="sm"
                      className="flex-1 capitalize"
                    >
                      {status === 'active' ? 'available' : status}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Drivers Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredDrivers.map((driver, index) => (
            <motion.div
              key={driver.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow">
                <CardContent className="p-6">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-lg font-bold text-white">
                        {getInitials(driver.name)}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-gray-100">
                          {driver.name}
                        </h3>
                        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                          <Star className="h-3 w-3 text-yellow-400 mr-1 fill-current" />
                          {driver.rating} ({driver.totalRides} rides)
                        </div>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        driver.status === 'AVAILABLE'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                          : driver.status === 'BUSY'
                          ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
                      }`}
                    >
                      {driver.status}
                    </span>
                  </div>

                  {/* Vehicle Info */}
                  <div className="mb-4 p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Vehicle</span>
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                        {driver.vehicleType}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Number</span>
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                        {driver.vehicleNumber}
                      </span>
                    </div>
                  </div>

                  {/* Contact */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Mail className="h-4 w-4 mr-2" />
                      {driver.email}
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Phone className="h-4 w-4 mr-2" />
                      {driver.phone}
                    </div>
                  </div>

                  {/* Earnings */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="text-center p-3 rounded-xl bg-green-50 dark:bg-green-950">
                      <p className="text-lg font-bold text-green-600">
                        {formatCurrency(driver.todayEarnings)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Today</p>
                    </div>
                    <div className="text-center p-3 rounded-xl bg-primary-50 dark:bg-primary-950">
                      <p className="text-lg font-bold text-primary-600">
                        {formatCurrency(driver.totalEarnings)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      View Details
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Approve
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </Layout>
  );
}