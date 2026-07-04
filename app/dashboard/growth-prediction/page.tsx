'use client';

import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { GrowthPredictionDashboard } from '@/features/growth-prediction/components/growth-prediction-dashboard';

export default function GrowthPredictionPage() {
  return (
    <DashboardLayout>
      <GrowthPredictionDashboard />
    </DashboardLayout>
  );
}
