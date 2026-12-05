import React from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import DemoBanner from '../common/DemoBanner';
import Footer from './Footer';

export default function DashboardLayout({ title, subtitle, actions, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <DemoBanner />
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 overflow-x-hidden px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            {(title || actions) && (
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  {title && (
                    <h1 className="font-display text-2xl font-bold text-navy-900">
                      {title}
                    </h1>
                  )}
                  {subtitle && (
                    <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
                  )}
                </div>
                {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
              </div>
            )}
            {children}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}
