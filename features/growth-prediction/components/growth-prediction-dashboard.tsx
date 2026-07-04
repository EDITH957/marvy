'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';
import { useProfileStore } from '@/lib/store/profile-store';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs } from '@/components/ui/tabs';
import { EmptyState } from '@/components/shared/empty-state';
import { generateGrowthPrediction } from '@/lib/services/ai-service';
import { getFetalWeightByWeek } from '@/lib/utils/calculations';
import { Baby, Ruler, Weight, CalendarDays, TrendingUp, Sparkles, RefreshCw } from 'lucide-react';
import type { GrowthPrediction } from '@/types';

const milestoneIcons: Record<string, string> = {
  quickening: '👶',
  anomaly: '🔍',
  diabetes: '🩸',
  'third-trimester': '📈',
  preparation: '🎒',
  positioning: '🔄',
  term: '🎉',
};

export function GrowthPredictionDashboard() {
  const { user } = useAuthStore();
  const { motherProfile, pregnancyProfile, loadProfiles } = useProfileStore();
  const [predictions, setPredictions] = useState<GrowthPrediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => { if (user?.id) loadProfiles(user.id); }, [user?.id, loadProfiles]);

  const generatePredictions = () => {
    if (!pregnancyProfile || !motherProfile) return;
    setLoading(true);
    interface FetusFallback { id: string; label: string; estimatedWeight?: number; estimatedHeight?: number; }
    const fetuses: FetusFallback[] = pregnancyProfile.fetuses?.length > 0
      ? pregnancyProfile.fetuses.map(f => ({ id: f.id, label: f.label, estimatedWeight: f.estimatedWeight, estimatedHeight: f.estimatedHeight }))
      : [{ id: 'default', label: 'Baby' }];
    const results = fetuses.map((fetus) =>
      generateGrowthPrediction({
        fetusId: fetus.id,
        fetusLabel: fetus.label,
        motherId: motherProfile.id,
        currentWeek: pregnancyProfile.gestationalAge,
        currentWeight: fetus.estimatedWeight || undefined,
        currentHeight: fetus.estimatedHeight || undefined,
        pregnancyType: motherProfile.pregnancyType,
      })
    );
    setPredictions(results);
    setLoading(false);
  };

  useEffect(() => {
    if (predictions.length === 0 && pregnancyProfile && motherProfile) {
      generatePredictions();
    }
  }, [pregnancyProfile, motherProfile]);

  if (!mounted) return null;

  if (!motherProfile || !pregnancyProfile) {
    return (
      <div className="space-y-6">
        <PageHeader title="Baby Growth Predictions" description="Track and predict your baby's growth journey" />
        <EmptyState icon={<Baby className="h-8 w-8" />} title="Profile required" description="Set up your pregnancy profile first." />
      </div>
    );
  }

  const stdWeight = getFetalWeightByWeek(pregnancyProfile.gestationalAge);
  const week = pregnancyProfile.gestationalAge;

  const tabs = (predictions.length > 0 ? predictions : [{ id: 'default', fetusId: 'default', fetusLabel: 'Baby' } as GrowthPrediction]).map((p) => ({
    id: p.fetusId,
    label: p.fetusLabel,
    icon: <Baby className="h-4 w-4" />,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Baby Growth Predictions"
        description="AI-powered growth tracking and weekly development insights"
        actions={
          <Button size="sm" variant="outline" onClick={generatePredictions} loading={loading} icon={<RefreshCw className="h-4 w-4" />}>
            Refresh
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Current Week"
          value={`Week ${week}`}
          icon={<CalendarDays className="h-5 w-5" />}
          variant="primary"
          description={`${40 - week} weeks remaining`}
        />
        <StatCard
          title="Standard Weight"
          value={stdWeight > 0 ? `${stdWeight}g` : '--'}
          icon={<Weight className="h-5 w-5" />}
          variant="default"
          description="Average at this week"
        />
        <StatCard
          title="Babies"
          value={pregnancyProfile.fetuses?.length || 1}
          icon={<Baby className="h-5 w-5" />}
          variant="success"
          description={motherProfile.pregnancyType}
        />
        <StatCard
          title="Est. Birth Weight"
          value={predictions[0] ? `${predictions[0].estimatedWeightAtBirth}g` : '--'}
          icon={<TrendingUp className="h-5 w-5" />}
          variant="success"
        />
      </div>

      {predictions.length === 0 && !loading && (
        <EmptyState title="No predictions yet" description="Click refresh to generate growth predictions." />
      )}

      {predictions.length > 0 && (
        <Tabs tabs={tabs} variant="underline">
          {(tabId) => {
            const prediction = predictions.find((p) => p.fetusId === tabId) || predictions[0];
            if (!prediction) return null;

            return (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Weight className="h-4 w-4 text-pink-500" /> Current Weight</CardTitle></CardHeader>
                    <CardContent>
                      <p className="text-3xl font-bold text-zinc-900 dark:text-white">{prediction.currentWeight}g</p>
                      <Progress value={prediction.growthPercentile} max={100} size="sm" variant="default" className="mt-3" showLabel label="Growth Percentile" />
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2 text-base"><TrendingUp className="h-4 w-4 text-emerald-500" /> Est. Birth Weight</CardTitle></CardHeader>
                    <CardContent>
                      <p className="text-3xl font-bold text-zinc-900 dark:text-white">{prediction.estimatedWeightAtBirth}g</p>
                      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Projected at full term</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Ruler className="h-4 w-4 text-blue-500" /> Height</CardTitle></CardHeader>
                    <CardContent>
                      <p className="text-3xl font-bold text-zinc-900 dark:text-white">{prediction.currentHeight > 0 ? `${prediction.currentHeight}cm` : '--'}</p>
                      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Current estimated height</p>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Sparkles className="h-4 w-4 text-purple-500" /> Weekly Development
                    </CardTitle>
                    <CardDescription>What's happening at week {prediction.currentWeek}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-lg bg-gradient-to-r from-purple-50 to-pink-50 p-4 dark:from-purple-950/30 dark:to-pink-950/30">
                      <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{prediction.weeklyDevelopment}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <CalendarDays className="h-4 w-4 text-amber-500" /> Upcoming Milestones
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {prediction.upcomingMilestones.map((milestone, i) => (
                        <div key={i} className="flex items-start gap-3 rounded-lg border border-zinc-100 p-3 dark:border-zinc-800">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-50 text-sm dark:bg-amber-950/30">
                            {milestoneIcons[Object.keys(milestoneIcons)[i]] || '📋'}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-zinc-900 dark:text-white">{milestone}</p>
                            <p className="text-xs text-zinc-500">
                              {i === 0 && week < 20 ? `Around week 20 (${20 - week} weeks away)`
                                : i === 1 && week < 24 ? `Around week 22 (${22 - week} weeks away)`
                                : i === 2 && week < 28 ? `Around week 26 (${26 - week} weeks away)`
                                : i === 3 && week < 32 ? `Around week 32 (${32 - week} weeks away)`
                                : i === 4 && week < 36 ? `Around week 36 (${36 - week} weeks away)`
                                : 'Upcoming'}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle className="text-base">Recommendations</CardTitle></CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {prediction.recommendations.map((rec, i) => (
                        <li key={i} className="flex items-start gap-2 rounded-lg bg-pink-50 px-3 py-2 text-sm text-pink-700 dark:bg-pink-950/30 dark:text-pink-300">
                          <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-pink-500" /> {rec}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </div>
            );
          }}
        </Tabs>
      )}
    </div>
  );
}
