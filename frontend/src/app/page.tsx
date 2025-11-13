"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Car,
  Users,
  Shield,
  Zap,
  TrendingUp,
  ArrowRight,
  CheckCircle,
  Clock,
  Award,
  Star,
  BarChart3,
  MapPin,
  Sparkles,
  Globe,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function HomePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900 transition-colors duration-300">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/70 dark:bg-slate-900/70 backdrop-blur-2xl border-b border-slate-200/50 dark:border-slate-800/50 shadow-sm">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            <div
              className="flex items-center space-x-3 cursor-pointer group"
              onClick={() => router.push("/")}
            >
              <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 dark:from-blue-500 dark:to-violet-500 shadow-lg group-hover:shadow-xl transition-all duration-300">
                <Car className="h-6 w-6 text-white" />
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-400 to-violet-400 opacity-0 group-hover:opacity-100 transition-opacity blur-xl"></div>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                  CabifyX
                </h1>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Smart Mobility
                </p>
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-8">
              <a
                href="#features"
                className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                How It Works
              </a>
              <a
                href="#testimonials"
                className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                Reviews
              </a>
            </div>

            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => router.push("/auth/login")}
                className="hidden sm:inline-flex text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Sign In
              </Button>
              <Button
                onClick={() => router.push("/auth/register")}
                className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 dark:from-blue-500 dark:to-violet-500 dark:hover:from-blue-600 dark:hover:to-violet-600 text-white shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <span className="relative z-10">Get Started</span>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-violet-400 opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 px-6 lg:px-8 overflow-hidden">
        {/* Elegant Background Elements */}
        <div className="absolute inset-0 -z-10">
          {/* Grid Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8882_1px,transparent_1px),linear-gradient(to_bottom,#8882_1px,transparent_1px)] bg-[size:40px_40px] dark:bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)]"></div>

          {/* Gradient Orbs */}
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-400/20 dark:bg-blue-500/10 rounded-full blur-3xl"></div>
          <div className="absolute top-20 right-1/4 w-80 h-80 bg-violet-400/20 dark:bg-violet-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-indigo-400/20 dark:bg-indigo-500/10 rounded-full blur-3xl"></div>
        </div>

        <div className="mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              {/* Badge */}
              <div className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-blue-50 to-violet-50 dark:from-blue-950/50 dark:to-violet-950/50 border border-blue-200/50 dark:border-blue-800/50 backdrop-blur-xl shadow-lg">
                <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span className="text-sm font-semibold bg-gradient-to-r from-blue-600 to-violet-600 dark:from-blue-400 dark:to-violet-400 bg-clip-text text-transparent">
                  India's Leading Ride Platform
                </span>
              </div>

              {/* Main Heading */}
              <div className="space-y-6">
                <h1 className="text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight">
                  <span className="block text-slate-900 dark:text-white">
                    Smart Mobility
                  </span>
                  <span className="block bg-gradient-to-r from-blue-600 via-violet-600 to-purple-600 dark:from-blue-400 dark:via-violet-400 dark:to-purple-400 bg-clip-text text-transparent mt-2">
                    For Everyone
                  </span>
                </h1>

                <p className="text-xl text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                  Experience seamless transportation with our advanced platform.
                  Save money, reduce emissions, and travel smarter.
                </p>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  onClick={() => router.push("/auth/register")}
                  className="group relative overflow-hidden bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 dark:from-blue-500 dark:to-violet-500 dark:hover:from-blue-600 dark:hover:to-violet-600 text-white shadow-xl hover:shadow-2xl transition-all duration-300 text-base h-14 px-8"
                >
                  <span className="relative z-10 flex items-center">
                    Start Your Journey
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-violet-400 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => {
                    document
                      .getElementById("features")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="text-base h-14 px-8 border-2 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all duration-300"
                >
                  Explore Features
                </Button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-8 pt-8">
                {[
                  { value: "50K+", label: "Active Users" },
                  { value: "1M+", label: "Rides" },
                  { value: "4.8★", label: "Rating" },
                ].map((stat, index) => (
                  <div key={index} className="space-y-1">
                    <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-violet-600 dark:from-blue-400 dark:to-violet-400 bg-clip-text text-transparent">
                      {stat.value}
                    </div>
                    <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Image/Card */}
            <div className="relative">
              <div className="relative w-full h-[600px] rounded-3xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
                {/* Radial Gradient Background */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.15),transparent_70%)] dark:bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.1),transparent_70%)]"></div>

                {/* Floating Elements */}
                <div className="absolute top-1/4 left-1/4 w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-500 opacity-20 blur-xl animate-pulse"></div>
                <div
                  className="absolute bottom-1/3 right-1/4 w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-500 opacity-20 blur-xl animate-pulse"
                  style={{ animationDelay: "1s" }}
                ></div>

                {/* Center Content */}
                <div className="relative h-full flex flex-col items-center justify-center p-12 space-y-8">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-violet-500 opacity-20 blur-3xl rounded-full"></div>
                    <Car
                      className="relative h-40 w-40 text-blue-600 dark:text-blue-400"
                      strokeWidth={1.5}
                    />
                  </div>
                  <div className="text-center space-y-3">
                    <h3 className="text-3xl font-bold text-slate-900 dark:text-white">
                      Ready to Go?
                    </h3>
                    <p className="text-lg text-slate-600 dark:text-slate-400">
                      Your ride is just a tap away
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted By Section */}
      <section className="py-16 px-6 lg:px-8 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              {
                icon: Shield,
                label: "Verified Safe",
                value: "100%",
                color: "from-green-500 to-emerald-500",
              },
              {
                icon: Zap,
                label: "Avg Pickup",
                value: "3 min",
                color: "from-yellow-500 to-orange-500",
              },
              {
                icon: Users,
                label: "Daily Rides",
                value: "10K+",
                color: "from-blue-500 to-indigo-500",
              },
              {
                icon: TrendingUp,
                label: "Savings",
                value: "50%",
                color: "from-violet-500 to-purple-500",
              },
            ].map((item, index) => (
              <div
                key={index}
                className="flex items-center space-x-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 backdrop-blur-xl border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-all duration-300"
              >
                <div
                  className={`flex-shrink-0 h-14 w-14 flex items-center justify-center rounded-xl bg-gradient-to-br ${item.color} shadow-lg`}
                >
                  <item.icon className="h-7 w-7 text-white" strokeWidth={2} />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">
                    {item.value}
                  </div>
                  <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    {item.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        className="py-32 px-6 lg:px-8 bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-950"
      >
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 mb-6">
              <Globe className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                Our Features
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
              Why Choose CabifyX
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-400">
              Advanced features designed for modern commuters
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Car,
                title: "Instant Hailing",
                description:
                  "Book private cabs instantly with our AI-powered matching. Multiple vehicle options available.",
                gradient: "from-blue-500 to-indigo-500",
              },
              {
                icon: Users,
                title: "Smart Sharing",
                description:
                  "Share rides with verified users. Split costs and reduce your environmental impact.",
                gradient: "from-violet-500 to-purple-500",
              },
              {
                icon: Shield,
                title: "Safety First",
                description:
                  "Real-time tracking, verified drivers, and 24/7 emergency support for peace of mind.",
                gradient: "from-green-500 to-emerald-500",
              },
              {
                icon: BarChart3,
                title: "Transparent Pricing",
                description:
                  "Clear upfront pricing with no hidden fees. Know exactly what you will pay.",
                gradient: "from-orange-500 to-red-500",
              },
              {
                icon: Clock,
                title: "Time Efficient",
                description:
                  "AI-powered route optimization ensures fastest arrival at your destination.",
                gradient: "from-yellow-500 to-orange-500",
              },
              {
                icon: Award,
                title: "Rewards Program",
                description:
                  "Earn points on every ride. Redeem for discounts and exclusive benefits.",
                gradient: "from-pink-500 to-rose-500",
              },
            ].map((feature, index) => (
              <Card
                key={index}
                className="group relative overflow-hidden border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-2xl transition-all duration-300"
              >
                <CardContent className="p-8 space-y-6">
                  <div
                    className={`relative h-16 w-16 flex items-center justify-center rounded-2xl bg-gradient-to-br ${feature.gradient} shadow-lg group-hover:scale-110 transition-transform duration-300`}
                  >
                    <feature.icon
                      className="h-8 w-8 text-white"
                      strokeWidth={2}
                    />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-violet-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="py-32 px-6 lg:px-8 bg-white dark:bg-slate-900"
      >
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-6">
              How It Works
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-400">
              Get started in three simple steps
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            {[
              {
                step: "01",
                title: "Create Account",
                description:
                  "Sign up in under 2 minutes. Verify your identity with secure authentication.",
                icon: Users,
                color: "from-blue-500 to-indigo-500",
              },
              {
                step: "02",
                title: "Book Your Ride",
                description:
                  "Choose destination and vehicle type. Select hailing or sharing options.",
                icon: MapPin,
                color: "from-violet-500 to-purple-500",
              },
              {
                step: "03",
                title: "Enjoy Journey",
                description:
                  "Track driver in real-time. Rate experience and earn rewards.",
                icon: CheckCircle,
                color: "from-green-500 to-emerald-500",
              },
            ].map((item, index) => (
              <div key={index} className="relative group">
                {index < 2 && (
                  <div className="hidden md:block absolute top-16 left-full w-full h-0.5 bg-gradient-to-r from-blue-600 to-violet-600 dark:from-blue-500 dark:to-violet-500 opacity-30"></div>
                )}
                <div className="relative bg-gradient-to-br from-slate-50 to-white dark:from-slate-800 dark:to-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-3xl p-8 space-y-6 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-2xl transition-all duration-300">
                  <div className="flex items-center justify-between">
                    <div
                      className={`text-6xl font-black bg-gradient-to-br ${item.color} bg-clip-text text-transparent opacity-20`}
                    >
                      {item.step}
                    </div>
                    <div
                      className={`h-16 w-16 flex items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} shadow-xl group-hover:scale-110 transition-transform duration-300`}
                    >
                      <item.icon
                        className="h-8 w-8 text-white"
                        strokeWidth={2}
                      />
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6 lg:px-8 relative overflow-hidden bg-gradient-to-br from-blue-600 via-violet-600 to-purple-600 dark:from-blue-500 dark:via-violet-500 dark:to-purple-500">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_50%)]"></div>
        <div className="relative mx-auto max-w-4xl text-center space-y-10">
          <h2 className="text-4xl lg:text-6xl font-bold text-white">
            Ready to Transform Your Commute?
          </h2>
          <p className="text-xl lg:text-2xl text-white/90 max-w-2xl mx-auto">
            Join thousands of satisfied users experiencing smarter
            transportation
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => router.push("/auth/register")}
              className="bg-white hover:bg-slate-100 text-blue-600 text-lg h-16 px-10 shadow-2xl"
            >
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-2 border-white text-white hover:bg-white/10 text-lg h-16 px-10"
            >
              Download App
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 px-6 lg:px-8 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
        <div className="mx-auto max-w-7xl">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 dark:from-blue-500 dark:to-violet-500">
                  <Car className="h-6 w-6 text-white" />
                </div>
                <span className="text-xl font-bold text-slate-900 dark:text-white">
                  CabifyX
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Smart mobility solutions for modern India. Ride smarter, save
                more.
              </p>
            </div>

            {[
              {
                title: "Product",
                links: ["Features", "Pricing", "Safety", "Support"],
              },
              {
                title: "Company",
                links: ["About", "Careers", "Blog", "Press"],
              },
              {
                title: "Legal",
                links: ["Privacy", "Terms", "Security", "Cookies"],
              },
            ].map((column, index) => (
              <div key={index} className="space-y-4">
                <h3 className="font-bold text-slate-900 dark:text-white">
                  {column.title}
                </h3>
                <ul className="space-y-3">
                  {column.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <a
                        href="#"
                        className="text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              © 2025 CabifyX. All rights reserved.
            </p>
            <div className="flex items-center space-x-2">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="h-5 w-5 text-yellow-500 fill-current"
                />
              ))}
              <span className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-2">
                4.8 from 10,000+ reviews
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
