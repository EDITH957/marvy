'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { StatCard } from '@/components/shared/stat-card';
import { PregnancyProgress } from '@/components/shared/pregnancy-progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/lib/store/auth-store';
import { useProfileStore } from '@/lib/store/profile-store';
import { useTrackingStore } from '@/lib/store/tracking-store';
import { getDaysUntilDue } from '@/lib/utils/date';
import { getBloodPressureCategory, getPossibleGenotypes } from '@/lib/utils/calculations';
import { Weight, Activity, Baby, Dna } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { motherProfile, pregnancyProfile, loadProfiles } = useProfileStore();
  const { weightEntries, bloodPressureEntries, loadTrackingData } = useTrackingStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => { if (user?.id) loadProfiles(user.id); }, [user?.id, loadProfiles]);
  useEffect(() => { if (motherProfile?.id) loadTrackingData(motherProfile.id); }, [motherProfile?.id, loadTrackingData]);

  if (!mounted) return null;

  const latestWeight = weightEntries[0];
  const latestBP = bloodPressureEntries[0];
  const gestationalAge = pregnancyProfile?.gestationalAge ?? 0;
  const trimester = pregnancyProfile?.trimester ?? 1;
  const daysUntilDue = pregnancyProfile?.dueDate ? getDaysUntilDue(pregnancyProfile.dueDate) : 0;
  const bpCategory = latestBP ? getBloodPressureCategory(latestBP.systolic, latestBP.diastolic) : null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Welcome, {user?.fullName?.split(' ')[0] || 'Mother'}</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Here&apos;s your pregnancy health overview</p>
        </div>

        {pregnancyProfile && (
          <PregnancyProgress currentWeek={gestationalAge} dueDate={pregnancyProfile.dueDate} trimester={trimester} />
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard title="Current Weight" value={latestWeight ? latestWeight.weight + ' kg' : '--'} icon={<Weight className="h-5 w-5" />} variant="primary" />
          <StatCard title="Blood Pressure" value={latestBP ? latestBP.systolic + '/' + latestBP.diastolic : '--'} icon={<Activity className="h-5 w-5" />} description={bpCategory || 'No data'} variant={bpCategory === 'Normal' || !bpCategory ? 'default' : 'warning'} />
          <StatCard title="Days Until Due" value={daysUntilDue > 0 ? daysUntilDue : 0} icon={<Baby className="h-5 w-5" />} variant="success" description={daysUntilDue > 0 ? 'remaining' : 'past due'} />
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>My Profile</CardTitle>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Your personal and pregnancy information</p>
            </div>
            <Link href="/dashboard/profile">
              <span className="inline-flex h-9 items-center rounded-lg bg-pink-600 px-4 text-sm font-medium text-white hover:bg-pink-700">Edit Profile</span>
            </Link>
          </CardHeader>
          <CardContent>
            {motherProfile ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-xs font-medium text-zinc-500">Name</p>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">{motherProfile.fullName}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-zinc-500">Pregnancy Type</p>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white capitalize">{motherProfile.pregnancyType}</p>
                  </div>
                  {pregnancyProfile && (
                    <>
                      <div>
                        <p className="text-xs font-medium text-zinc-500">Week of Pregnancy</p>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-white">Week {pregnancyProfile.gestationalAge}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-zinc-500">Due Date</p>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-white">{new Date(pregnancyProfile.dueDate).toLocaleDateString()}</p>
                      </div>
                    </>
                  )}
                  <div>
                    <p className="text-xs font-medium text-zinc-500">Your Genotype</p>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">{motherProfile.genotype || 'Not set'}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-zinc-500">Partner's Genotype</p>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">{motherProfile.partnerGenotype || 'Not set'}</p>
                  </div>
                </div>
                {(motherProfile.genotype && motherProfile.partnerGenotype) && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg bg-purple-50 p-3 dark:bg-purple-950/30">
                    <Dna className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    <span className="text-xs text-purple-700 dark:text-purple-300">
                      Possible baby genotypes: {getPossibleGenotypes(motherProfile.genotype, motherProfile.partnerGenotype)}
                    </span>
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center justify-between">
                <p className="text-sm text-zinc-500">Set up your profile to get started</p>
                <Link href="/dashboard/profile">
                  <span className="inline-flex h-9 items-center rounded-lg bg-pink-600 px-4 text-sm font-medium text-white hover:bg-pink-700">Set Up Profile</span>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </DashboardLayout>
  );
}
