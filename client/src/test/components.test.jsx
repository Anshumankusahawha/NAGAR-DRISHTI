import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import AIAnalysisPanel from '../components/ai/AIAnalysisPanel';
import ComplaintCard from '../components/complaints/ComplaintCard';

describe('NAGAR DRISHTI UI Components', () => {
  it('renders StatusBadge and PriorityBadge correctly', () => {
    render(
      <div>
        <StatusBadge status="in_progress" />
        <PriorityBadge severity="critical" />
      </div>
    );
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('Critical')).toBeInTheDocument();
  });

  it('renders AIAnalysisPanel with Demo AI indicator and confidence', () => {
    render(
      <AIAnalysisPanel
        analysis={{
          category: 'garbage',
          severity: 'high',
          confidence: 0.88,
          suggested_department: 'Sanitation Department',
          reasoning: 'Visible roadside waste accumulation.',
          recommended_action: 'Dispatch sanitation cart.',
          isDemo: true,
        }}
        routing={{ departmentName: 'Sanitation Department' }}
      />
    );
    expect(screen.getByText('Demo AI')).toBeInTheDocument();
    expect(screen.getByText('88% confidence')).toBeInTheDocument();
    expect(screen.getByText('Sanitation Department')).toBeInTheDocument();
  });

  it('renders ComplaintCard with complaint ID, title, and link', () => {
    render(
      <MemoryRouter>
        <ComplaintCard
          complaint={{
            complaintId: 'ND-VNS-1001',
            title: 'Overflowing garbage vat near Lanka Crossing',
            description: 'Household waste overflowing near gate.',
            category: 'garbage',
            severity: 'high',
            status: 'in_progress',
            location: { area: 'Lanka', landmark: 'BHU Gate' },
            department: { name: 'Sanitation Department' },
            supporterCount: 3,
            createdAt: new Date().toISOString(),
          }}
        />
      </MemoryRouter>
    );
    expect(screen.getByText('ND-VNS-1001')).toBeInTheDocument();
    expect(
      screen.getByText('Overflowing garbage vat near Lanka Crossing')
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Details/i })).toHaveAttribute(
      'href',
      '/complaints/ND-VNS-1001'
    );
  });
});
