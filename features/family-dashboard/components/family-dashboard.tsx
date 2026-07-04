'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';
import { useProfileStore } from '@/lib/store/profile-store';
import { useTrackingStore } from '@/lib/store/tracking-store';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Progress } from '@/components/ui/progress';
import { EmptyState } from '@/components/shared/empty-state';
import { calculateGestationalAge, getDaysUntilDue } from '@/lib/utils/date';
import { getBloodPressureCategory, getBloodSugarCategory, assessRiskLevel } from '@/lib/utils/calculations';
import { Users, UserPlus, Heart, Baby, CalendarDays, Activity, AlertTriangle, Shield, Phone, Mail, Trash2, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';
import type { FamilyMember, FamilyActivity } from '@/types';

const MOCK_FAMILY: FamilyMember[] = [
  { id: 'fm1', motherId: '', name: 'John Doe', relationship: 'Partner', email: 'john@example.com', phone: '+1-555-0100', accessLevel: 'monitor', isActive: true, createdAt: '2026-01-01' },
  { id: 'fm2', motherId: '', name: 'Mary Smith', relationship: 'Mother', email: 'mary@example.com', phone: '+1-555-0200', accessLevel: 'emergency', isActive: true, createdAt: '2026-01-01' },
];

const MOCK_ACTIVITIES: FamilyActivity[] = [
  { id: 'fa1', motherId: '', familyMemberId: 'fm1', type: 'milestone', title: 'Week 24 milestone reached', description: 'John viewed the weekly milestone update', date: new Date().toISOString(), severity: 'info' },
  { id: 'fa2', motherId: '', familyMemberId: 'fm2', type: 'reading', title: 'Blood pressure reading', description: 'Mary was notified of your latest BP reading', date: new Date(Date.now() - 86400000).toISOString(), severity: 'info' },
];

export function FamilyDashboard() {
  const { user } = useAuthStore();
  const { motherProfile, pregnancyProfile, loadProfiles } = useProfileStore();
  const { weightEntries, bloodPressureEntries, bloodSugarEntries, loadTrackingData } = useTrackingStore();
  const [mounted, setMounted] = useState(false);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [activities, setActivities] = useState<FamilyActivity[]>([]);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitePhone, setInvitePhone] = useState('');
  const [inviteRelation, setInviteRelation] = useState('Partner');
  const [inviteAccess, setInviteAccess] = useState<'view' | 'monitor' | 'emergency'>('monitor');

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => { if (user?.id) loadProfiles(user.id); }, [user?.id, loadProfiles]);
  useEffect(() => { if (motherProfile?.id) loadTrackingData(motherProfile.id); }, [motherProfile?.id, loadTrackingData]);

  useEffect(() => {
    const stored = localStorage.getItem('mamacare-family');
    if (stored) setFamilyMembers(JSON.parse(stored));
    else setFamilyMembers(MOCK_FAMILY);
    const storedActivities = localStorage.getItem('mamacare-family-activities');
    if (storedActivities) setActivities(JSON.parse(storedActivities));
    else setActivities(MOCK_ACTIVITIES);
  }, []);

  const saveFamily = (members: FamilyMember[]) => {
    setFamilyMembers(members);
    localStorage.setItem('mamacare-family', JSON.stringify(members));
  };

  const saveActivities = (acts: FamilyActivity[]) => {
    setActivities(acts);
    localStorage.setItem('mamacare-family-activities', JSON.stringify(acts));
  };

  const handleInvite = () => {
    if (!inviteName || !inviteEmail || !motherProfile) return;
    const newMember: FamilyMember = {
      id: uuidv4(),
      motherId: motherProfile.id,
      name: inviteName,
      relationship: inviteRelation,
      email: inviteEmail,
      phone: invitePhone,
      accessLevel: inviteAccess,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    const updated = [newMember, ...familyMembers];
    saveFamily(updated);
    const newActivity: FamilyActivity = {
      id: uuidv4(), motherId: motherProfile.id, familyMemberId: newMember.id,
      type: 'alert', title: `${inviteName} added as ${inviteRelation}`,
      description: `Access level: ${inviteAccess}`, date: new Date().toISOString(),
    };
    saveActivities([newActivity, ...activities]);
    setShowInviteModal(false);
    setInviteName(''); setInviteEmail(''); setInvitePhone('');
    toast.success(`${inviteName} has been invited!`);
  };

  const removeMember = (id: string) => {
    const updated = familyMembers.filter((m) => m.id !== id);
    saveFamily(updated);
    toast.success('Family member removed');
  };

  if (!mounted) return null;

  const latestBP = bloodPressureEntries[0];
  const latestBS = bloodSugarEntries[0];
  const bpCategory = latestBP ? getBloodPressureCategory(latestBP.systolic, latestBP.diastolic) : null;
  const bsCategory = latestBS ? getBloodSugarCategory(latestBS.level, latestBS.type) : null;
  const daysUntilDue = pregnancyProfile?.dueDate ? getDaysUntilDue(pregnancyProfile.dueDate) : 0;
  const gestationalAge = pregnancyProfile?.gestationalAge ?? 0;
  const riskLevel = assessRiskLevel(
    bpCategory === 'Stage 2' || bpCategory === 'Crisis' ? 30 : bpCategory === 'Stage 1' ? 60 : bpCategory === 'Elevated' ? 80 : 90
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Family Dashboard"
        description="Keep your loved ones informed and connected"
        actions={
          <Button size="sm" icon={<UserPlus className="h-4 w-4" />} onClick={() => setShowInviteModal(true)}>
            Invite Member
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Family Members" value={familyMembers.length} icon={<Users className="h-5 w-5" />} variant="primary" description="Connected" />
        <StatCard title="Pregnancy Week" value={`Week ${gestationalAge}`} icon={<Baby className="h-5 w-5" />} variant="success" />
        <StatCard title="Days Until Due" value={daysUntilDue > 0 ? daysUntilDue : 0} icon={<CalendarDays className="h-5 w-5" />} variant="success" description={daysUntilDue > 0 ? 'remaining' : 'past due'} />
        <StatCard title="Recent Activity" value={activities.length} icon={<Activity className="h-5 w-5" />} variant="default" description="Updates" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Users className="h-5 w-5 text-pink-500" /> Family Members</CardTitle>
            <CardDescription>People who can monitor your pregnancy journey</CardDescription>
          </CardHeader>
          <CardContent>
            {familyMembers.length === 0 ? (
              <EmptyState title="No members yet" description="Invite family members to keep them connected." />
            ) : (
              <div className="space-y-3">
                {familyMembers.map((member) => (
                  <div key={member.id} className="flex items-center justify-between rounded-lg border border-zinc-100 p-3 dark:border-zinc-800">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-50 text-pink-600 dark:bg-pink-950/30 dark:text-pink-400">
                        <Heart className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-zinc-900 dark:text-white">{member.name}</p>
                        <p className="text-xs text-zinc-500">{member.relationship} &middot; {member.accessLevel} access</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="flex items-center gap-1 text-xs text-zinc-400"><Mail className="h-3 w-3" /> {member.email}</span>
                          <span className="flex items-center gap-1 text-xs text-zinc-400"><Phone className="h-3 w-3" /> {member.phone}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={member.isActive ? 'success' : 'default'} size="sm">{member.isActive ? 'Active' : 'Inactive'}</Badge>
                      <button onClick={() => removeMember(member.id)} className="rounded-lg p-1.5 text-zinc-400 hover:bg-red-50 hover:text-red-500">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5 text-blue-500" /> Shared Health Snapshot</CardTitle>
              <CardDescription>Health data visible to family members</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-zinc-100 p-3 dark:border-zinc-800">
                  <p className="text-xs font-medium text-zinc-500">Blood Pressure</p>
                  <p className="text-lg font-bold text-zinc-900 dark:text-white">{latestBP ? `${latestBP.systolic}/${latestBP.diastolic}` : '--'}</p>
                  <p className="text-xs text-zinc-400">{bpCategory || 'No data'}</p>
                </div>
                <div className="rounded-lg border border-zinc-100 p-3 dark:border-zinc-800">
                  <p className="text-xs font-medium text-zinc-500">Blood Sugar</p>
                  <p className="text-lg font-bold text-zinc-900 dark:text-white">{latestBS ? `${latestBS.level} mg/dL` : '--'}</p>
                  <p className="text-xs text-zinc-400">{bsCategory || 'No data'}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-600 dark:text-zinc-400">Overall Risk Level</span>
                <Badge variant={riskLevel === 'high' ? 'danger' : riskLevel === 'moderate' ? 'warning' : 'success'}>{riskLevel}</Badge>
              </div>
              {motherProfile?.emergencyContacts && motherProfile.emergencyContacts.length > 0 && (
                <div className="rounded-lg bg-amber-50 p-3 dark:bg-amber-950/30">
                  <div className="flex items-center gap-2 text-sm font-medium text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="h-4 w-4" /> Emergency Contacts
                  </div>
                  {motherProfile.emergencyContacts.map((c) => (
                    <p key={c.id} className="mt-1 text-xs text-amber-600 dark:text-amber-400">{c.name} - {c.phone}</p>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Clock className="h-5 w-5 text-amber-500" /> Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {activities.length === 0 ? (
                <EmptyState title="No activity yet" description="Family activity will appear here." />
              ) : (
                <div className="space-y-2">
                  {activities.slice(0, 5).map((act) => (
                    <div key={act.id} className="flex items-start gap-3 rounded-lg border border-zinc-100 p-2.5 dark:border-zinc-800">
                      <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${act.severity === 'critical' ? 'bg-red-50 text-red-500' : act.severity === 'warning' ? 'bg-amber-50 text-amber-500' : 'bg-blue-50 text-blue-500'}`}>
                        {act.type === 'alert' ? <AlertTriangle className="h-3.5 w-3.5" /> : <Activity className="h-3.5 w-3.5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-zinc-900 dark:text-white truncate">{act.title}</p>
                        <p className="text-[11px] text-zinc-500 truncate">{act.description}</p>
                        <p className="text-[10px] text-zinc-400">{new Date(act.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal open={showInviteModal} onClose={() => setShowInviteModal(false)} title="Invite Family Member" description="They will be able to monitor your pregnancy journey">
        <div className="space-y-4">
          <Input label="Full Name" value={inviteName} onChange={(e) => setInviteName(e.target.value)} placeholder="e.g., John Doe" />
          <Input label="Email Address" type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="john@example.com" />
          <Input label="Phone Number" value={invitePhone} onChange={(e) => setInvitePhone(e.target.value)} placeholder="+1-555-0100" />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Relationship</label>
            <div className="flex gap-2">
              {['Partner', 'Mother', 'Father', 'Sibling', 'Friend'].map((r) => (
                <button key={r} onClick={() => setInviteRelation(r)} className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${inviteRelation === r ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400'}`}>
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Access Level</label>
            <div className="flex gap-2">
              {[
                { value: 'view' as const, label: 'View Only', desc: 'See health data' },
                { value: 'monitor' as const, label: 'Monitor', desc: 'Get updates' },
                { value: 'emergency' as const, label: 'Emergency', desc: 'Receive alerts' },
              ].map((opt) => (
                <button key={opt.value} onClick={() => setInviteAccess(opt.value)} className={`flex-1 rounded-lg border p-2 text-left text-xs transition-colors ${inviteAccess === opt.value ? 'border-pink-300 bg-pink-50 dark:border-pink-700 dark:bg-pink-950/30' : 'border-zinc-200 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800'}`}>
                  <span className="block font-medium text-zinc-900 dark:text-white">{opt.label}</span>
                  <span className="text-zinc-500">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setShowInviteModal(false)}>Cancel</Button>
            <Button onClick={handleInvite} icon={<UserPlus className="h-4 w-4" />}>Send Invite</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
