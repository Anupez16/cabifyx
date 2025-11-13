'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRideStore } from '@/store/useRideStore';
import Layout from '@/components/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Bell,
  Car,
  Users,
  DollarSign,
  CheckCircle,
  AlertCircle,
  Info,
  Trash2,
  Check,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Notification, NotificationType } from '@/types';
import { toast } from 'react-toastify';

export default function NotificationsPage() {
  const router = useRouter();
  const { 
    user, 
    token, 
    notifications, 
    unreadCount,
    markAsRead,
    clearNotifications,
  } = useRideStore();

  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    if (!token) {
      toast.error('Please login to view notifications');
      router.push('/auth/login');
    }
  }, [token, router]);

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case NotificationType.RIDE_ASSIGNED:
      case NotificationType.RIDE_STARTED:
      case NotificationType.RIDE_COMPLETED:
        return <Car className="h-5 w-5" />;
      case NotificationType.PAYMENT_SUCCESS:
        return <DollarSign className="h-5 w-5" />;
      case NotificationType.DRIVER_ARRIVED:
        return <CheckCircle className="h-5 w-5" />;
      case NotificationType.BENCH_USER_JOINED:
        return <Users className="h-5 w-5" />;
      default:
        return <Bell className="h-5 w-5" />;
    }
  };

  const getNotificationColor = (type: NotificationType) => {
    switch (type) {
      case NotificationType.RIDE_ASSIGNED:
      case NotificationType.DRIVER_ARRIVED:
        return 'from-blue-500 to-blue-700';
      case NotificationType.RIDE_STARTED:
        return 'from-green-500 to-green-700';
      case NotificationType.RIDE_COMPLETED:
        return 'from-purple-500 to-purple-700';
      case NotificationType.PAYMENT_SUCCESS:
        return 'from-emerald-500 to-emerald-700';
      case NotificationType.BENCH_USER_JOINED:
        return 'from-yellow-500 to-yellow-700';
      default:
        return 'from-gray-500 to-gray-700';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const handleMarkAsRead = (notificationId: string) => {
    markAsRead(notificationId);
    toast.success('Marked as read');
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear all notifications?')) {
      clearNotifications();
      toast.success('All notifications cleared');
    }
  };

  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.isRead)
    : notifications;

  // Mock notifications if empty
  const mockNotifications: Notification[] = [
    {
      id: '1',
      userId: user?.id || '',
      type: NotificationType.RIDE_ASSIGNED,
      title: 'Driver Assigned',
      message: 'Rajesh Kumar is coming to pick you up. ETA: 5 mins',
      isRead: false,
      createdAt: new Date(Date.now() - 120000).toISOString(),
    },
    {
      id: '2',
      userId: user?.id || '',
      type: NotificationType.BENCH_USER_JOINED,
      title: 'User Joined Your Bench',
      message: 'Sarah Johnson joined your share bench on the same route',
      isRead: false,
      createdAt: new Date(Date.now() - 300000).toISOString(),
    },
    {
      id: '3',
      userId: user?.id || '',
      type: NotificationType.PAYMENT_SUCCESS,
      title: 'Payment Successful',
      message: '₹150 has been deducted from your wallet for your last ride',
      isRead: true,
      createdAt: new Date(Date.now() - 7200000).toISOString(),
    },
    {
      id: '4',
      userId: user?.id || '',
      type: NotificationType.RIDE_COMPLETED,
      title: 'Ride Completed',
      message: 'Thank you for riding with us! Please rate your driver.',
      isRead: true,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: '5',
      userId: user?.id || '',
      type: NotificationType.DRIVER_ARRIVED,
      title: 'Driver Arrived',
      message: 'Your driver has arrived at the pickup location',
      isRead: true,
      createdAt: new Date(Date.now() - 172800000).toISOString(),
    },
  ];

  const displayNotifications = notifications.length > 0 ? filteredNotifications : mockNotifications;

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
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Notifications
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
            </p>
          </div>
          {displayNotifications.length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleClearAll}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          )}
        </motion.div>

        {/* Filter Tabs */}
        <div className="flex space-x-2">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => setFilter('all')}
            size="sm"
          >
            All ({notifications.length || mockNotifications.length})
          </Button>
          <Button
            variant={filter === 'unread' ? 'default' : 'outline'}
            onClick={() => setFilter('unread')}
            size="sm"
          >
            Unread ({unreadCount || mockNotifications.filter(n => !n.isRead).length})
          </Button>
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          <AnimatePresence>
            {displayNotifications.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Card className="border-none shadow-xl">
                  <CardContent className="p-12 text-center">
                    <Bell className="h-16 w-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                      No Notifications
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      You're all caught up! Check back later for updates.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              displayNotifications.map((notification, index) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                >
                  <Card
                    className={`border-none shadow-lg hover:shadow-xl transition-all cursor-pointer ${
                      !notification.isRead
                        ? 'bg-primary-50 dark:bg-primary-950 border-l-4 border-primary-600'
                        : ''
                    }`}
                    onClick={() => !notification.isRead && handleMarkAsRead(notification.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-4">
                        {/* Icon */}
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${getNotificationColor(
                            notification.type
                          )} text-white shadow-lg flex-shrink-0`}
                        >
                          {getNotificationIcon(notification.type)}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-1">
                            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                              {notification.title}
                            </h3>
                            {!notification.isRead && (
                              <div className="h-2 w-2 rounded-full bg-primary-600 flex-shrink-0 ml-2 mt-1.5" />
                            )}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500 dark:text-gray-500">
                              {formatTime(notification.createdAt)}
                            </span>
                            {!notification.isRead && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMarkAsRead(notification.id);
                                }}
                                className="text-xs h-7"
                              >
                                <Check className="h-3 w-3 mr-1" />
                                Mark as read
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}