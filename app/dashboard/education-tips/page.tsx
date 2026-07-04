'use client';

import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { PageHeader } from '@/components/shared/page-header';
import { SimpleTips } from '@/features/education-tips/components/simple-tips';

export default function EducationTipsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          title="Education Tips"
          description="Simple tips for a healthy pregnancy"
        />
        <SimpleTips />
      </div>
    </DashboardLayout>
  );
}