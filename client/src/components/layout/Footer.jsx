import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../common/Logo';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-navy-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo dark size="sm" />
          <p className="mt-3 max-w-md text-xs leading-relaxed text-slate-400">
            NAGAR DRISHTI — &ldquo;From Civic Complaints to Verified Action.&rdquo;
            An AI-assisted civic reporting, triage, routing, and resolution verification
            platform designed for Indian urban centers (demonstrated with synthetic Varanasi data).
          </p>
          <p className="mt-3 text-[11px] text-amber-300/90">
            Disclaimer: This hackathon MVP uses synthetic demonstration data and is not
            officially affiliated with Varanasi Nagar Nigam or any government agency.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
            Platform
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-slate-400">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            <li><Link to="/map" className="hover:text-white">Varanasi City Map</Link></li>
            <li><Link to="/report" className="hover:text-white">Report a Civic Issue</Link></li>
            <li><Link to="/login" className="hover:text-white">Sign In</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
            Governance &amp; AI Safety
          </h4>
          <ul className="mt-3 space-y-2 text-xs text-slate-400">
            <li>Human-in-the-loop officer priority</li>
            <li>Mandatory citizen confirmation</li>
            <li>Private complaint isolation</li>
            <li>Full municipal audit trail</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-800 px-4 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} NAGAR DRISHTI Civic Tech MVP. Built for transparent urban governance.
      </div>
    </footer>
  );
}
