import React from 'react';

export default function Logo({ dark = false, size = 'md' }) {
  const dim = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 48 48"
        className={`${dim} shrink-0`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Nagar Drishti Logo"
      >
        <rect width="48" height="48" rx="12" fill={dark ? '#112240' : '#0B172A'} />
        {/* Stylized City Skyline */}
        <path
          d="M10 33V24H15V33M17 33V19H23V33M25 33V21H31V33M33 33V25H38V33"
          stroke="#60A5FA"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Civic Eye / Vision Arc */}
        <path
          d="M8 17C12.5 11.5 18 9 24 9C30 9 35.5 11.5 40 17"
          stroke="#2563EB"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="24" cy="14" r="3.2" fill="#38BDF8" />
        <path d="M8 35H40" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div className="leading-tight">
        <div
          className={`font-display font-bold tracking-tight ${
            size === 'sm' ? 'text-base' : 'text-lg'
          } ${dark ? 'text-white' : 'text-navy-900'}`}
        >
          NAGAR <span className="text-civic-500">DRISHTI</span>
        </div>
        <div
          className={`text-[10px] font-medium tracking-wider uppercase ${
            dark ? 'text-slate-300' : 'text-slate-500'
          }`}
        >
          AI Civic Action Agent
        </div>
      </div>
    </div>
  );
}
