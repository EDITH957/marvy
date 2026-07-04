'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';
import { useProfileStore } from '@/lib/store/profile-store';
import { useTrackingStore } from '@/lib/store/tracking-store';
import { useRiskStore } from '@/lib/store/risk-store';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { EmptyState } from '@/components/shared/empty-state';
import { LoadingState } from '@/components/shared/loading-state';
import { AlertTriangle, Heart, BrainCircuit, Shield, RefreshCw, CheckCircle, Activity, Droplets, Weight } from 'lucide-react';
import type { RiskPrediction, RiskCondition } from '@/types';
import { toast } from 'sonner';

const riskColors: Record<string, string> = {
  critical: 'text-red-600 bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-900',
  high: 'text-orange-600 bg-orange-50 border-orange-200 dark:bg-orange-950/30 dark:border-orange-900',
  moderate: 'text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-900',
  low: 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900',
};

const riskBadgeVariant: Record<string, 'danger' | 'warning' | 'success'> = {
  critical: 'danger',
  high: 'warning',
  moderate: 'warning',
  low: 'success',
};

export function RiskPredictionDashboard() {
  const { user } = useAuthStore();
  const { motherProfile, pregnancyProfile, loadProfiles } = useProfileStore();
  const { weightEntries, bloodPressureEntries, bloodSugarEntries, loadTrackingData } = useTrackingStore();
  const { latestPrediction, isLoading, runRiskAssessment } = useRiskStore();
  const [mounted, setMounted] = useState(false);
  const [assessment, setAssessment] = useState<RiskPrediction | null>(null);
  const [running, setRunning] = useState(false);
  const [selectedCondition, setSelectedCondition] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (user?.id) loadProfiles(user.id);
  }, [user?.id, loadProfiles]);

  useEffect(() => {
    if (motherProfile?.id) {
      loadTrackingData(motherProfile.id);
    }
  }, [motherProfile?.id, loadTrackingData]);

  useEffect(() => {
    if (latestPrediction) setAssessment(latestPrediction);
  }, [latestPrediction]);

  const handleRunAssessment = async () => {
    if (!motherProfile || !pregnancyProfile) return;
    setRunning(true);
    try {
      const latestWeight = weightEntries[0];
      const latestBP = bloodPressureEntries[0];
      const latestBS = bloodSugarEntries[0];

      const result = await runRiskAssessment({
        motherId: motherProfile.id,
        age: motherProfile.age,
        pregnancyType: motherProfile.pregnancyType,
        gestationalAge: pregnancyProfile.gestationalAge,
        systolic: latestBP?.systolic || 120,
        diastolic: latestBP?.diastolic || 80,
        bloodSugar: latestBS?.level || 100,
        sugarType: latestBS?.type || 'fasting',
        weight: latestWeight?.weight || 60,
        height: 165,
        bmi: 22,
        previousPreterm: motherProfile.medicalHistory.previousPregnancies > 0 && motherProfile.medicalHistory.previousC_sections > 0,
        previousGDM: motherProfile.medicalHistory.preExistingConditions.includes('gestational diabetes'),
        familyHistoryHypertension: false,
        familyHistoryDiabetes: false,
        cervicalLengthShort: false,
        infections: false,
        nutritionStatus: 'good',
        hemoglobin: undefined,
        hasProteinuria: false,
        bloodType: motherProfile.medicalHistory.bloodType,
        rhFactor: motherProfile.medicalHistory.rhFactor,
        previousJaundice: false,
        fetusesCount: pregnancyProfile.fetuses?.length || 1,
      });
      setAssessment(result);
      toast.success('Risk assessment completed');
    } catch {
      toast.error('Assessment failed');
    } finally {
      setRunning(false);
    }
  };

  useEffect(() => {
    if (!assessment && !running && motherProfile && pregnancyProfile) {
      handleRunAssessment();
    }
  }, [motherProfile, pregnancyProfile]);

  if (!mounted) return null;
  if (!motherProfile || !pregnancyProfile) {
    return (
      <div className="space-y-6">
        <PageHeader title="AI Risk Prediction" description="Comprehensive health risk assessment powered by AI" />
        <EmptyState icon={<BrainCircuit className="h-8 w-8" />} title="Profile required" description="Complete your profile and pregnancy information first." />
      </div>
    );
  }

  const getScoreVariant = (score: number) => {
    if (score >= 80) return 'success';
    if (score >= 50) return 'warning';
    return 'danger';
  };

  const highRiskCount = assessment?.conditions.filter(c => c.riskLevel === 'high' || c.riskLevel === 'critical').length || 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Risk Prediction"
        description="Comprehensive AI-powered risk assessment for a healthier pregnancy"
        actions={
          <Button size="sm" variant="outline" onClick={handleRunAssessment} loading={running} icon={<RefreshCw className="h-4 w-4" />}>
            Run Assessment
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Pregnancy Risk Score"
          value={assessment ? `${assessment.overallRiskScore}/100` : '--'}
          icon={<Heart className="h-5 w-5" />}
          variant={getScoreVariant(assessment?.overallRiskScore ?? 100)}
        />
        <StatCard
          title="Active Concerns"
          value={highRiskCount > 0 ? `${highRiskCount} detected` : 'None'}
          icon={<AlertTriangle className="h-5 w-5" />}
          variant={highRiskCount > 0 ? 'warning' : 'success'}
          description={highRiskCount > 0 ? 'Requires attention' : 'All clear'}
        />
        <StatCard
          title="Blood Pressure"
          value={bloodPressureEntries[0] ? `${bloodPressureEntries[0].systolic}/${bloodPressureEntries[0].diastolic}` : '--'}
          icon={<Activity className="h-5 w-5" />}
          variant="default"
        />
        <StatCard
          title="Blood Sugar"
          value={bloodSugarEntries[0] ? `${bloodSugarEntries[0].level} mg/dL` : '--'}
          icon={<Droplets className="h-5 w-5" />}
          variant="default"
        />
      </div>

      {assessment && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Risk Score Overview</CardTitle>
              <CardDescription>Overall pregnancy risk score based on multiple health factors</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-full border-4 border-pink-200 dark:border-pink-900">
                  <div className="text-center">
                    <span className="text-3xl font-bold text-zinc-900 dark:text-white">{assessment.overallRiskScore}</span>
                    <span className="text-sm text-zinc-400">/100</span>
                    <p className="text-xs font-medium text-zinc-500">Risk Score</p>
                  </div>
                </div>
                <div className="flex-1 space-y-3">
                  <Progress value={assessment.overallRiskScore} max={100} size="lg" variant={getScoreVariant(assessment.overallRiskScore)} showLabel label="Health Status" />
                  <div className="flex flex-wrap gap-2">
                    {assessment.conditions.filter(c => c.riskLevel === 'high' || c.riskLevel === 'critical').map((c) => (
                      <Badge key={c.condition} variant={c.riskLevel === 'critical' ? 'danger' : 'warning'}>{c.condition}</Badge>
                    ))}
                  </div>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">{assessment.nextCheckupAdvice}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Condition Risk Breakdown</CardTitle>
                <CardDescription>Detailed risk analysis for each condition</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {assessment.conditions.map((condition) => (
                  <div key={condition.condition}>
                    <button
                      onClick={() => setSelectedCondition(selectedCondition === condition.condition ? null : condition.condition)}
                      className={`w-full rounded-lg border p-3 text-left transition-all ${riskColors[condition.riskLevel] || riskColors.low}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{condition.condition}</span>
                          <Badge variant={riskBadgeVariant[condition.riskLevel] || 'success'} size="sm">
                            {condition.riskLevel}
                          </Badge>
                        </div>
                        <span className="text-xs font-medium">{condition.probability}% probability</span>
                      </div>
                      {condition.riskLevel !== 'low' && (
                        <Progress
                          value={condition.probability}
                          max={100}
                          size="sm"
                          variant={riskBadgeVariant[condition.riskLevel] || 'success'}
                          className="mt-2"
                        />
                      )}
                    </button>
                    {selectedCondition === condition.condition && (
                      <div className="mt-2 space-y-3 rounded-lg border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
                        <div>
                          <p className="text-xs font-medium text-zinc-500 uppercase">Description</p>
                          <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">{condition.description}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-zinc-500 uppercase">Warning Signs</p>
                          <ul className="mt-1 space-y-1">
                            {condition.warningSigns.map((sign, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-amber-500" /> {sign}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-zinc-500 uppercase">Preventive Measures</p>
                          <ul className="mt-1 space-y-1">
                            {condition.preventiveMeasures.map((measure, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                                <CheckCircle className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" /> {measure}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="space-y-4">
              {assessment.urgentActions.length > 0 && (
                <Card className="border-red-200 dark:border-red-900">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-red-600">
                      <AlertTriangle className="h-5 w-5" /> Urgent Actions Required
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {assessment.urgentActions.map((action, i) => (
                        <li key={i} className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300">
                          {action}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5 text-pink-500" /> Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {assessment.recommendations.slice(0, 5).map((rec, i) => (
                      <li key={i} className="flex items-start gap-2 rounded-lg bg-pink-50 px-3 py-2 text-sm text-pink-700 dark:bg-pink-950/30 dark:text-pink-300">
                        <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-pink-500" /> {rec}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-emerald-500" /> Nutrition & Lifestyle
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="mb-2 text-xs font-medium text-zinc-500 uppercase">Nutrition Tips</p>
                    <ul className="space-y-1">
                      {assessment.nutritionTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                          <CheckCircle className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" /> {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-medium text-zinc-500 uppercase">Lifestyle Tips</p>
                    <ul className="space-y-1">
                      {assessment.lifestyleTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                          <Shield className="mt-0.5 h-3 w-3 shrink-0 text-blue-500" /> {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}

      {running && <LoadingState message="Analyzing your health data..." />}
    </div>
  );
}
