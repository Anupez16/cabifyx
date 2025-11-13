'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Car, Users, DollarSign, Shield, Clock, Leaf } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FeaturesSection() {
  const features = [
    {
      icon: Car,
      title: 'Instant Cab Hailing',
      description: 'Book a private cab instantly. Choose from cars, autos, or bikes based on your preference.',
      gradient: 'from-blue-500 to-blue-700',
      bgGradient: 'from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20',
    },
    {
      icon: Users,
      title: 'Smart Ride Sharing',
      description: 'Share your ride with others going the same way. Split fares and reduce your carbon footprint.',
      gradient: 'from-purple-500 to-purple-700',
      bgGradient: 'from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20',
    },
    {
      icon: DollarSign,
      title: 'Save Money',
      description: 'Get the best rates with our competitive pricing. Share rides and save up to 50% on fares.',
      gradient: 'from-green-500 to-green-700',
      bgGradient: 'from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20',
    },
    {
      icon: Shield,
      title: '100% Safe & Secure',
      description: 'Verified drivers, real-time tracking, and 24/7 support ensure your safety every ride.',
      gradient: 'from-red-500 to-red-700',
      bgGradient: 'from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20',
    },
    {
      icon: Clock,
      title: 'Quick & Reliable',
      description: 'Average pickup time of 3 minutes. Track your driver in real-time with live updates.',
      gradient: 'from-yellow-500 to-yellow-700',
      bgGradient: 'from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20',
    },
    {
      icon: Leaf,
      title: 'Eco-Friendly',
      description: 'Reduce carbon emissions by sharing rides. Together we can make a difference.',
      gradient: 'from-teal-500 to-teal-700',
      bgGradient: 'from-teal-50 to-teal-100 dark:from-teal-900/20 dark:to-teal-800/20',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {features.map((feature, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ y: -8, transition: { duration: 0.2 } }}
        >
          <Card className="border-none shadow-xl hover:shadow-2xl transition-all h-full bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900">
            <CardContent className="p-8 space-y-4">
              <div className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.gradient} shadow-lg`}>
                <feature.icon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                {feature.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {feature.description}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}