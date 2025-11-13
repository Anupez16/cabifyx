'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from './ui/button';
import { Car, Users, Zap, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export default function HeroSection() {
  const router = useRouter();

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 px-6 py-20 text-white shadow-2xl lg:px-12">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 h-64 w-64 rounded-full bg-white blur-3xl"></div>
        <div className="absolute bottom-10 right-10 h-96 w-96 rounded-full bg-white blur-3xl"></div>
      </div>

      <div className="relative z-10 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left Content */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex flex-col justify-center"
        >
          <div className="mb-6 inline-flex items-center space-x-2 rounded-full bg-white/20 px-4 py-2 backdrop-blur-sm w-fit">
            <Zap className="h-4 w-4 text-yellow-300" />
            <span className="text-sm font-semibold">India's Smartest Ride Platform</span>
          </div>

          <h1 className="mb-6 text-5xl font-extrabold leading-tight lg:text-6xl">
            Ride Smart.
            <br />
            <span className="text-secondary-300">Ride Together.</span>
          </h1>

          <p className="mb-8 text-xl text-primary-100 lg:text-2xl">
            Book a private cab or share your ride with others. Save money, reduce traffic, and make new friends along the way.
          </p>

          <div className="flex flex-col space-y-4 sm:flex-row sm:space-x-4 sm:space-y-0">
            <Button
              onClick={() => router.push('/auth/register')}
              size="xl"
              className="bg-white text-primary-700 hover:bg-gray-100 shadow-xl"
            >
              <Users className="mr-2 h-5 w-5" />
              Get Started Free
            </Button>
            <Button
              onClick={() => router.push('/about')}
              variant="outline"
              size="xl"
              className="border-2 border-white text-white hover:bg-white/10"
            >
              Learn More
            </Button>
          </div>

          {/* Trust Badges */}
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <div className="flex items-center space-x-2">
              <Shield className="h-5 w-5 text-green-300" />
              <span className="text-sm font-medium">100% Safe & Secure</span>
            </div>
            <div className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-yellow-300" />
              <span className="text-sm font-medium">Instant Booking</span>
            </div>
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-300" />
              <span className="text-sm font-medium">50K+ Happy Users</span>
            </div>
          </div>
        </motion.div>

        {/* Right Content - Animated Car Illustration */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative flex items-center justify-center"
        >
          <div className="relative">
            {/* Animated Car */}
            <motion.div
              animate={{
                y: [0, -20, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="relative z-10"
            >
              <div className="flex h-64 w-64 items-center justify-center rounded-full bg-white/10 backdrop-blur-lg shadow-2xl lg:h-80 lg:w-80">
                <Car className="h-32 w-32 text-white lg:h-40 lg:w-40" />
              </div>
            </motion.div>

            {/* Floating Elements */}
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.5, 0.8, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute top-10 -right-10 h-32 w-32 rounded-full bg-secondary-400/30 blur-2xl"
            />
            <motion.div
              animate={{
                scale: [1, 1.3, 1],
                opacity: [0.3, 0.6, 0.3],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5,
              }}
              className="absolute bottom-10 -left-10 h-40 w-40 rounded-full bg-accent-400/30 blur-2xl"
            />
          </div>
        </motion.div>
      </div>

      {/* Bottom Wave Decoration */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full"
        >
          <path
            d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
            fill="white"
            fillOpacity="0.1"
          />
        </svg>
      </div>
    </section>
  );
}