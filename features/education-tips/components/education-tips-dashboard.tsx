'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';
import { useProfileStore } from '@/lib/store/profile-store';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, Heart, Apple, Baby, Activity, Pill, ChevronRight } from 'lucide-react';

interface Tip {
  id: string;
  title: string;
  category: string;
  icon: React.ReactNode;
  color: string;
  items: string[];
}

const tips: Tip[] = [
  {
    id: '1', title: 'Stay Hydrated', category: 'wellness',
    icon: <Heart className="h-5 w-5" />, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/30',
    items: ['Drink 8-10 glasses of water daily', 'Limit caffeine to 200mg per day', 'Avoid sugary drinks and soda'],
  },
  {
    id: '2', title: 'Eat Nutritious Foods', category: 'nutrition',
    icon: <Apple className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30',
    items: ['Eat plenty of fruits and vegetables', 'Include protein in every meal', 'Take your prenatal vitamins daily', 'Eat small, frequent meals to manage nausea'],
  },
  {
    id: '3', title: 'Gentle Exercise', category: 'fitness',
    icon: <Activity className="h-5 w-5" />, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/30',
    items: ['Walk for 20-30 minutes daily', 'Try prenatal yoga or stretching', 'Listen to your body and rest when needed', 'Avoid heavy lifting and high-impact sports'],
  },
  {
    id: '4', title: 'Baby Development', category: 'baby',
    icon: <Baby className="h-5 w-5" />, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/30',
    items: ['Talk and sing to your baby every day', 'Your baby can hear you from week 18', 'Feel for kicks and movements daily', 'Track your baby\'s growth at each check-up'],
  },
  {
    id: '5', title: 'Medication Safety', category: 'medication',
    icon: <Pill className="h-5 w-5" />, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/30',
    items: ['Always check with your doctor before taking any medicine', 'Some herbal teas and supplements may not be safe', 'Keep your prenatal vitamins at the same time each day', 'Tell your doctor about all medicines you take'],
  },
  {
    id: '6', title: 'Rest and Sleep', category: 'wellness',
    icon: <Lightbulb className="h-5 w-5" />, color: 'text-pink-600 bg-pink-50 dark:bg-pink-950/30',
    items: ['Sleep on your left side after 20 weeks', 'Use pillows to support your belly and back', 'Nap when you feel tired', 'Aim for 7-9 hours of sleep each night'],
  },
];

const categories = ['all', 'wellness', 'nutrition', 'fitness', 'baby', 'medication'];

const categoryLabels: Record<string, string> = {
  all: 'All Tips',
  wellness: 'Wellness',
  nutrition: 'Nutrition',
  fitness: 'Fitness',
  baby: 'Baby',
  medication: 'Medication',
};

export function EducationTipsDashboard() {
  const { user } = useAuthStore();
  const { motherProfile, pregnancyProfile, loadProfiles } = useProfileStore();
  const [mounted, setMounted] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [expandedTip, setExpandedTip] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => { if (user?.id) loadProfiles(user.id); }, [user?.id, loadProfiles]);

  if (!mounted) return null;

  const filtered = activeCategory === 'all' ? tips : tips.filter((t) => t.category === activeCategory);

  return (
    <div className="space-y-6">
      <PageHeader title="Simple Educational Tips" description="Quick tips for a healthy pregnancy" />

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              activeCategory === cat
                ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700'
            }`}
          >
            {categoryLabels[cat]}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((tip) => {
          const isOpen = expandedTip === tip.id;
          return (
            <div key={tip.id}>
              <button
                onClick={() => setExpandedTip(isOpen ? null : tip.id)}
                className="w-full rounded-xl border border-zinc-200 bg-white p-4 text-left transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div className="flex items-start justify-between">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${tip.color}`}>
                    {tip.icon}
                  </div>
                  <ChevronRight className={`h-4 w-4 text-zinc-400 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-zinc-900 dark:text-white">{tip.title}</h3>
                <Badge variant="outline" size="sm" className="mt-2">{categoryLabels[tip.category]}</Badge>
              </button>
              {isOpen && (
                <Card className="mt-2">
                  <CardContent className="p-4">
                    <ul className="space-y-2">
                      {tip.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pink-100 text-xs font-medium text-pink-600 dark:bg-pink-900/40 dark:text-pink-400">{i + 1}</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}