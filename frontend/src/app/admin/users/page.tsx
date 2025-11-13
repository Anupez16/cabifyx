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
  Users,
  Search,
  Filter,
  MoreVertical,
  CheckCircle,
  XCircle,
  Ban,
  Mail,
  Phone,
  Calendar,
  Star,
  MapPin,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { formatCurrency, getInitials } from '@/lib/utils';

export default function AdminUsersPage() {
  const router = useRouter();
  const { user, token } = useRideStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'suspended'>('all');

  useEffect(() => {
    if (!token || user?.role !== 'ADMIN') {
      toast.error('Access denied');
      router.push('/');
    }
  }, [token, user, router]);

  // Mock users data
  const allUsers = Array.from({ length: 50 }, (_, i) => ({
    id: `user-${i + 1}`,
    name: ['Priya Sharma', 'Rahul Kumar', 'Anita Desai', 'Vikram Singh', 'Neha Patel', 'Amit Verma'][i % 6],
    email: `user${i + 1}@example.com`,
    phone: `+91 ${9000000000 + i}`,
    status: i % 10 === 0 ? 'suspended' : 'active',
    totalRides: Math.floor(Math.random() * 100) + 10,
    totalSpent: Math.floor(Math.random() * 5000) + 500,
    walletBalance: Math.floor(Math.random() * 1000),
    rating: (4 + Math.random()).toFixed(1),
    joinedAt: new Date(Date.now() - (i * 86400000 * Math.random() * 30)).toISOString(),
    lastActive: new Date(Date.now() - (Math.random() * 86400000 * 7)).toISOString(),
  }));

  const filteredUsers = allUsers.filter(u => {
    if (searchQuery && !u.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !u.email.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !u.phone.includes(searchQuery)) {
      return false;
    }
    if (filterStatus !== 'all' && u.status !== filterStatus) {
      return false;
    }
    return true;
  });

  const handleSuspendUser = (userId: string) => {
    toast.success('User suspended successfully');
  };

  const handleActivateUser = (userId: string) => {
    toast.success('User activated successfully');
  };

  const handleDeleteUser = (userId: string) => {
    if (confirm('Are you sure you want to delete this user?')) {
      toast.success('User deleted successfully');
    }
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
                User Management
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">
                Manage all platform users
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
              <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {allUsers.length}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Total Users</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {allUsers.filter(u => u.status === 'active').length}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Active</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <Ban className="h-8 w-8 text-red-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {allUsers.filter(u => u.status === 'suspended').length}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Suspended</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-lg">
            <CardContent className="p-4 text-center">
              <Calendar className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {allUsers.filter(u => new Date(u.joinedAt) > new Date(Date.now() - 86400000 * 7)).length}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">New (7d)</p>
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
                  placeholder="Search by name, email, or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  icon={<Search className="h-5 w-5" />}
                />
                <div className="flex space-x-2">
                  {(['all', 'active', 'suspended'] as const).map((status) => (
                    <Button
                      key={status}
                      variant={filterStatus === status ? 'default' : 'outline'}
                      onClick={() => setFilterStatus(status)}
                      size="sm"
                      className="flex-1 capitalize"
                    >
                      {status}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Users Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle>{filteredUsers.length} Users</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Contact
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Stats
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                    {filteredUsers.slice(0, 20).map((u, index) => (
                      <motion.tr
                        key={u.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.02 }}
                        className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-sm font-bold text-white flex-shrink-0">
                              {getInitials(u.name)}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                {u.name}
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                ID: {u.id}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 dark:text-gray-100">
                            <div className="flex items-center mb-1">
                              <Mail className="h-3 w-3 mr-2 text-gray-400" />
                              {u.email}
                            </div>
                            <div className="flex items-center">
                              <Phone className="h-3 w-3 mr-2 text-gray-400" />
                              {u.phone}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm">
                            <div className="text-gray-900 dark:text-gray-100 mb-1">
                              {u.totalRides} rides • {formatCurrency(u.totalSpent)}
                            </div>
                            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                              <Star className="h-3 w-3 text-yellow-400 mr-1 fill-current" />
                              {u.rating}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              u.status === 'active'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            {u.status === 'active' ? (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleSuspendUser(u.id)}
                              >
                                <Ban className="h-3 w-3 mr-1" />
                                Suspend
                              </Button>
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleActivateUser(u.id)}
                              >
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Activate
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
}