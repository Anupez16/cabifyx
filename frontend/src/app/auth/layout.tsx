import React from 'react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Background Pattern */}
      <div className="fixed inset-0 -z-10 overflow-hidden opacity-30">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary-400 blur-3xl"></div>
        <div className="absolute top-1/2 -left-40 h-80 w-80 rounded-full bg-secondary-400 blur-3xl"></div>
        <div className="absolute -bottom-40 right-1/3 h-80 w-80 rounded-full bg-accent-400 blur-3xl"></div>
      </div>
      
      {children}
    </div>
  );
}