'use client';

import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { FamilyDashboard } from '@/features/family-dashboard/components/family-dashboard';

export default function FamilyPage() {
  return (
    <DashboardLayout>
      <FamilyDashboard />
    </DashboardLayout>
  );
}
