import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <span className="font-mono text-sm font-bold text-civic-600">404</span>
        <h1 className="mt-2 font-display text-3xl font-bold text-navy-900">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          The civic portal route you requested does not exist.
        </p>
        <Link
          to="/"
          className="mt-6 rounded-xl bg-civic-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-civic-700"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
