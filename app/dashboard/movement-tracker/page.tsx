'use client';

import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { MovementTracker } from '@/features/movement-tracker/components/movement-tracker';

export default function MovementTrackerPage() {
  return (
    <DashboardLayout>
      <MovementTracker />
    </DashboardLayout>
  );
}
