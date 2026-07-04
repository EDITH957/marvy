'use client';

import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { RiskPredictionDashboard } from '@/features/risk-prediction/components/risk-prediction-dashboard';

export default function RiskPredictionPage() {
  return (
    <DashboardLayout>
      <RiskPredictionDashboard />
    </DashboardLayout>
  );
}
