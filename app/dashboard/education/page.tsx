'use client';

import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { EducationDashboard } from '@/features/education/components/education-dashboard';

export default function EducationPage() {
  return (
    <DashboardLayout>
      <EducationDashboard />
    </DashboardLayout>
  );
}
