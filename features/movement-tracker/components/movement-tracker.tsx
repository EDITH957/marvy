'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';
import { useProfileStore } from '@/lib/store/profile-store';
import { useRiskStore } from '@/lib/store/risk-store';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { EmptyState } from '@/components/shared/empty-state';
import { analyzeKickPattern } from '@/lib/services/ai-service';
import { Activity, Plus, Timer, TrendingDown, TrendingUp, Minus, AlertTriangle, Baby } from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

export function MovementTracker() {
  const { user } = useAuthStore();
  const { motherProfile, pregnancyProfile, loadProfiles } = useProfileStore();
  const { kickEntries, addKickEntry, loadKickEntries } = useRiskStore();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [counting, setCounting] = useState(false);
  const [kickCount, setKickCount] = useState(0);
  const [startTime, setStartTime] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => { if (user?.id) loadProfiles(user.id); }, [user?.id, loadProfiles]);
  useEffect(() => { if (motherProfile?.id) loadKickEntries(motherProfile.id); }, [motherProfile?.id, loadKickEntries]);

  const startCounting = () => {
    setCounting(true);
    setKickCount(0);
    const now = new Date().toISOString();
    setStartTime(now);
    setElapsed(0);
    timerRef.current = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);
  };

  const recordKick = () => {
    setKickCount((prev) => prev + 1);
  };

  const stopCounting = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!startTime || !motherProfile || !pregnancyProfile) return;

    const fetuses = pregnancyProfile.fetuses;
    const targetFetus = fetuses && fetuses.length > 0
      ? (activeTab === 'all' ? fetuses[0] : fetuses.find((f) => f.id === activeTab) || fetuses[0])
      : { id: 'default', label: 'Baby' };

    try {
      await addKickEntry({
        motherId: motherProfile.id,
        fetusId: targetFetus.id,
        fetusLabel: targetFetus.label,
        date: new Date().toISOString(),
        startTime,
        endTime: new Date().toISOString(),
        count: kickCount,
        durationMinutes: Math.round(elapsed / 60),
      });
      toast.success(`Recorded ${kickCount} kicks in ${Math.round(elapsed / 60)} minutes`);
    } catch {
      toast.error('Failed to save kick entry');
    }
    setCounting(false);
    setKickCount(0);
    setStartTime(null);
    setElapsed(0);
  };

  const fetuses = pregnancyProfile?.fetuses?.length ? pregnancyProfile.fetuses : [{ id: 'default', label: 'Baby' }];
  const filteredEntries = activeTab === 'all'
    ? kickEntries
    : kickEntries.filter((e) => e.fetusId === activeTab);

  const analysis = analyzeKickPattern(filteredEntries);

  if (!mounted) return null;

  if (!motherProfile || !pregnancyProfile) {
    return (
      <div className="space-y-6">
        <PageHeader title="Kick Counter" description="Track your baby's movements" />
        <EmptyState icon={<Baby className="h-8 w-8" />} title="Profile required" />
      </div>
    );
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Kick Counter" description="Track and analyze fetal movements" />

      {fetuses.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          <button onClick={() => setActiveTab('all')} className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'all' ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400'}`}>
            All Babies
          </button>
          {fetuses.map((f) => (
            <button key={f.id} onClick={() => setActiveTab(f.id)} className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${activeTab === f.id ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400'}`}>
              {f.label}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-pink-500" /> Kick Counter
            </CardTitle>
            <CardDescription>Count 10 kicks within 2 hours</CardDescription>
          </CardHeader>
          <CardContent>
            {!counting ? (
              <div className="flex flex-col items-center gap-6 py-8">
                <div className="flex h-32 w-32 items-center justify-center rounded-full bg-pink-50 dark:bg-pink-950/30">
                  <Baby className="h-16 w-16 text-pink-400" />
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-zinc-900 dark:text-white">Ready to Count?</p>
                  <p className="mt-1 text-sm text-zinc-500">Press start and tap each time baby kicks</p>
                </div>
                <Button size="lg" onClick={startCounting} icon={<Plus className="h-5 w-5" />}>
                  Start Counting
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-6 py-4">
                <div className="text-center">
                  <p className="text-sm font-medium text-zinc-500">Time Elapsed</p>
                  <p className="text-4xl font-bold text-zinc-900 dark:text-white tabular-nums">{formatTime(elapsed)}</p>
                </div>
                <button
                  onClick={recordKick}
                  className="flex h-40 w-40 items-center justify-center rounded-full bg-gradient-to-br from-pink-400 to-pink-600 text-white shadow-xl transition-all active:scale-95 hover:shadow-2xl"
                >
                  <div className="text-center">
                    <p className="text-5xl font-bold">{kickCount}</p>
                    <p className="text-sm font-medium text-pink-100">kicks</p>
                  </div>
                </button>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={recordKick} icon={<Plus className="h-4 w-4" />}>
                    Kick!
                  </Button>
                  <Button variant="secondary" onClick={stopCounting}>
                    Stop & Save
                  </Button>
                </div>
                <p className="text-xs text-zinc-400">Tap the circle or press "Kick!" to record each movement</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Movement Analysis</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border border-zinc-100 p-3 dark:border-zinc-800">
                <span className="text-sm text-zinc-600 dark:text-zinc-400">Average Kicks/Session</span>
                <span className="text-2xl font-bold text-zinc-900 dark:text-white">{analysis.averageDailyKicks}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-zinc-100 p-3 dark:border-zinc-800">
                <span className="text-sm text-zinc-600 dark:text-zinc-400">Trend</span>
                <div className="flex items-center gap-1.5">
                  {analysis.trend === 'increasing' && <TrendingUp className="h-5 w-5 text-emerald-500" />}
                  {analysis.trend === 'decreasing' && <TrendingDown className="h-5 w-5 text-red-500" />}
                  {analysis.trend === 'stable' && <Minus className="h-5 w-5 text-zinc-400" />}
                  <Badge variant={analysis.trend === 'decreasing' ? 'warning' : analysis.trend === 'increasing' ? 'success' : 'default'}>
                    {analysis.trend}
                  </Badge>
                </div>
              </div>
              {analysis.alert && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-900 dark:bg-red-950/30">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                    <p className="text-sm font-medium text-red-700 dark:text-red-300">{analysis.message}</p>
                  </div>
                </div>
              )}
              {!analysis.alert && (
                <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700 dark:bg-blue-950/30 dark:text-blue-300">{analysis.message}</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Sessions</CardTitle>
              <CardDescription>Last 5 kick counting sessions</CardDescription>
            </CardHeader>
            <CardContent>
              {filteredEntries.length === 0 ? (
                <EmptyState title="No entries" description="Start counting kicks to see history." />
              ) : (
                <div className="space-y-2">
                  {filteredEntries.slice(0, 5).map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between rounded-lg border border-zinc-100 px-3 py-2 dark:border-zinc-800">
                      <div>
                        <p className="text-sm font-medium text-zinc-900 dark:text-white">{entry.fetusLabel}</p>
                        <p className="text-xs text-zinc-500">{new Date(entry.date).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-zinc-900 dark:text-white">{entry.count} kicks</p>
                        <p className="text-xs text-zinc-500">{entry.durationMinutes} min</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
