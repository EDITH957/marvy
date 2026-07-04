'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/store/auth-store';
import { useProfileStore } from '@/lib/store/profile-store';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Book, Baby, Heart, Stethoscope, Apple, Activity as ActivityIcon, Sparkles, ChevronRight } from 'lucide-react';
import type { EducationArticle } from '@/types';

const educationData: EducationArticle[] = [
  {
    id: '1', category: 'weekly-tips', title: 'Week 12: End of First Trimester', summary: 'Your baby is now fully formed. Learn what is happening.',
    content: [
      'Your baby is now about 2.5 inches long. That is as big as a lime.',
      'All parts of your baby\'s body are now formed. They will keep growing.',
      'The risk of losing the baby goes down a lot after this week.',
      'You may feel more energy now. Morning sickness often gets better.',
      'Talk to your doctor about your next check-up.',
    ],
    weekRange: { start: 12, end: 13 }, trimester: 1, tags: ['first trimester', 'development', 'milestones'], readTimeMinutes: 4, isFeatured: true, createdAt: '2026-01-01',
  },
  {
    id: '2', category: 'weekly-tips', title: 'Week 20: Halfway There!', summary: 'A special scan and what to expect next.',
    content: [
      'Your baby is about 6.5 inches long and weighs about 300 grams.',
      'You will have a scan to check your baby\'s body. This is done between week 18 and 22.',
      'You may feel your baby move more now. This is called quickening.',
      'Your womb is now at the level of your belly button.',
      'Start thinking about the second half of your pregnancy.',
    ],
    weekRange: { start: 20, end: 21 }, trimester: 2, tags: ['second trimester', 'anatomy scan', 'movement'], readTimeMinutes: 5, isFeatured: true, createdAt: '2026-01-01',
  },
  {
    id: '3', category: 'weekly-tips', title: 'Week 28: Entering Third Trimester', summary: 'Get ready for the final part of pregnancy.',
    content: [
      'Your baby weighs about 1 kg (2.2 lbs) and is about 14.8 inches long.',
      'Your baby\'s brain is growing fast. Your baby can see light and hear sounds.',
      'You may feel your womb tighten now and then. This is normal. It is called Braxton Hicks.',
      'Count your baby\'s kicks every day. You should feel 10 kicks in 2 hours.',
      'Start packing your hospital bag and plan for the birth.',
    ],
    weekRange: { start: 28, end: 29 }, trimester: 3, tags: ['third trimester', 'preparation', 'kicks'], readTimeMinutes: 5, isFeatured: true, createdAt: '2026-01-01',
  },
  {
    id: '4', category: 'delivery-prep', title: 'Getting Ready for Birth', summary: 'What you need to do before your baby comes.',
    content: [
      'Pack your hospital bag by week 36. Pack things for you, your baby, and your partner.',
      'Make a birth plan. Write down how you want to manage pain and what you want during labor.',
      'Practice breathing slowly when you feel pain. This helps you relax.',
      'Learn the signs of labor: strong pains that come and go, water breaking, or blood showing.',
      'Plan how to get to the hospital. Have a backup plan too.',
    ],
    tags: ['delivery', 'birth plan', 'hospital bag', 'labor'], readTimeMinutes: 7, isFeatured: true, createdAt: '2026-01-01',
  },
  {
    id: '5', category: 'delivery-prep', title: 'The Stages of Labor', summary: 'Learn what happens during labor and birth.',
    content: [
      'Stage 1 (Early Labor): Your womb opens to 3-4 cm. Pains are mild and not regular. This can take hours or days.',
      'Stage 1 (Active Labor): Your womb opens from 4-7 cm. Pains get stronger and come every 3-5 minutes.',
      'Stage 1 (Transition): Your womb opens from 8-10 cm. Pains are very strong and close together.',
      'Stage 2 (Pushing): Your womb is fully open. You will feel like pushing. This can take minutes to 2-3 hours.',
      'Stage 3 (After Birth): After your baby is born, the placenta comes out within 5-30 minutes.',
    ],
    tags: ['labor', 'delivery', 'education'], readTimeMinutes: 6, isFeatured: false, createdAt: '2026-01-01',
  },
  {
    id: '6', category: 'breastfeeding', title: 'How to Breastfeed', summary: 'Simple tips to help you breastfeed your baby.',
    content: [
      'Start breastfeeding within the first hour after birth. This gives your baby the best start.',
      'Make sure your baby\'s mouth covers both the nipple and the dark area around it.',
      'Feed your baby when they are hungry. In the early weeks, this can be 8-12 times a day.',
      'Watch for signs your baby is hungry: rooting, sucking motions, or putting hands to mouth.',
      'Drink plenty of water and eat well. Breastfeeding uses about 500 extra calories each day.',
    ],
    tags: ['breastfeeding', 'newborn', 'nutrition'], readTimeMinutes: 5, isFeatured: true, createdAt: '2026-01-01',
  },
  {
    id: '7', category: 'breastfeeding', title: 'Breastfeeding Twins or Triplets', summary: 'Tips for feeding more than one baby.',
    content: [
      'Start breastfeeding as soon as you can after birth, even if babies are in special care.',
      'The football hold works well for twins. You can feed both at the same time.',
      'Feed each baby when they are hungry. Do not try to make them feed at the same time at first.',
      'Keep a log of which baby fed, which side, and for how long.',
      'Eat extra food (500-600 more calories per day) and drink lots of water.',
      'Ask for help from a breastfeeding expert if you need it.',
    ],
    tags: ['breastfeeding', 'multiples', 'twins', 'triplets'], readTimeMinutes: 6, isFeatured: true, createdAt: '2026-01-01',
  },
  {
    id: '8', category: 'newborn-care', title: 'Caring for Twins or Triplets', summary: 'How to take care of more than one newborn.',
    content: [
      'Keep a log of feeding and diaper changes for each baby.',
      'Use a special pillow made for feeding twins. It helps you feed both at once.',
      'Sleep when the babies sleep. Rest helps you recover.',
      'Accept help from family and friends. You do not have to do it alone.',
      'Keep things organized. Having two changing stations can help.',
      'Join a support group for parents of twins or triplets.',
    ],
    tags: ['newborn', 'multiples', 'twins', 'care'], readTimeMinutes: 5, isFeatured: true, createdAt: '2026-01-01',
  },
  {
    id: '9', category: 'newborn-care', title: 'Newborn Baby Care Guide', summary: 'Everything you need to know about caring for your new baby.',
    content: [
      'Cord care: Keep the cord stump clean and dry. Fold the diaper below it. It will fall off in 1-3 weeks.',
      'Bathing: Give sponge baths until the cord falls off. Then bathe 2-3 times a week in warm water.',
      'Sleep safety: Always put your baby on their back to sleep. Use a firm mattress. No pillows, blankets, or toys in the bed.',
      'Diapers: Newborns need 8-12 diaper changes a day. Watch for rashes and use cream if needed.',
      'Temperature: Normal baby temperature is 97.5-99.3°F (36.4-37.4°C). Call the doctor if fever is over 100.4°F (38°C).',
    ],
    tags: ['newborn', 'care', 'safety', 'basics'], readTimeMinutes: 7, isFeatured: false, createdAt: '2026-01-01',
  },
  {
    id: '10', category: 'nutrition', title: 'Eating Well During Pregnancy', summary: 'Good foods to eat for you and your baby.',
    content: [
      'Folate (Folic Acid): You need 600 mcg each day. Found in leafy greens, oranges, and fortified bread. It helps your baby\'s spine grow well.',
      'Iron: You need 27 mg each day. Found in lean meat, spinach, and beans. It stops anemia and helps your baby\'s blood.',
      'Calcium: You need 1000 mg each day. Found in milk, yogurt, cheese, and fortified plant milk. It builds your baby\'s bones and teeth.',
      'Protein: You need 71 g each day. Found in meat, eggs, beans, and nuts. It helps your baby grow.',
      'Omega-3 (DHA): You need 200-300 mg each day. Found in fish (low mercury) and algae supplements. It helps your baby\'s brain.',
    ],
    tags: ['nutrition', 'diet', 'vitamins', 'healthy eating'], readTimeMinutes: 6, isFeatured: true, createdAt: '2026-01-01',
  },
  {
    id: '11', category: 'exercise', title: 'Safe Exercise During Pregnancy', summary: 'Simple ways to stay active and healthy.',
    content: [
      'Walking: The safest exercise. Try to walk for 20-30 minutes each day.',
      'Prenatal yoga: Helps you stretch, relax, and get ready for labor.',
      'Swimming: Works your whole body without hurting your joints. Great in the third trimester.',
      'Pelvic floor exercises (Kegels): Squeeze the muscles you use to stop pee. This helps during labor and stops leaks.',
      'Avoid: Sports where you can fall, heavy lifting, and lying flat on your back after the first trimester.',
    ],
    tags: ['exercise', 'fitness', 'yoga', 'walking'], readTimeMinutes: 5, isFeatured: false, createdAt: '2026-01-01',
  },
];

const categoryMeta: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
  'weekly-tips': { icon: <Sparkles className="h-5 w-5" />, color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/30', label: 'Weekly Tips' },
  'delivery-prep': { icon: <Baby className="h-5 w-5" />, color: 'text-pink-600 bg-pink-50 dark:bg-pink-950/30', label: 'Getting Ready for Birth' },
  'breastfeeding': { icon: <Heart className="h-5 w-5" />, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/30', label: 'Breastfeeding' },
  'newborn-care': { icon: <Stethoscope className="h-5 w-5" />, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/30', label: 'Baby Care' },
  'nutrition': { icon: <Apple className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30', label: 'Eating Well' },
  'exercise': { icon: <ActivityIcon className="h-5 w-5" />, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/30', label: 'Exercise' },
};

export function EducationDashboard() {
  const { user } = useAuthStore();
  const { motherProfile, pregnancyProfile, loadProfiles } = useProfileStore();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedArticle, setSelectedArticle] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => { if (user?.id) loadProfiles(user.id); }, [user?.id, loadProfiles]);

  if (!mounted) return null;

  const categories = ['all', ...Object.keys(categoryMeta)];
  const filtered = activeTab === 'all' ? educationData : educationData.filter((a) => a.category === activeTab);
  const featured = educationData.filter((a) => a.isFeatured);

  const tabs = categories.map((c) => ({
    id: c,
    label: c === 'all' ? 'All Topics' : categoryMeta[c]?.label || c,
    icon: c === 'all' ? <Book className="h-4 w-4" /> : categoryMeta[c]?.icon,
  }));

  return (
    <div className="space-y-6">
      <PageHeader title="Education" description="Simple tips for you and your baby" />

      {pregnancyProfile && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.slice(0, 4).map((article) => {
            const meta = categoryMeta[article.category];
            return (
              <button key={article.id} onClick={() => setSelectedArticle(selectedArticle === article.id ? null : article.id)} className="rounded-xl border border-zinc-200 bg-white p-4 text-left transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
                <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${meta?.color || 'bg-zinc-100 text-zinc-600'}`}>{meta?.icon}</div>
                <h3 className="mb-1 text-sm font-semibold text-zinc-900 dark:text-white">{article.title}</h3>
                <p className="mb-2 text-xs text-zinc-500">{article.summary}</p>
                <div className="flex items-center gap-2">
                  <Badge variant="primary" size="sm">{article.readTimeMinutes} min read</Badge>
                  {article.weekRange && <Badge variant="outline" size="sm">Week {article.weekRange.start}-{article.weekRange.end}</Badge>}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((article) => {
          const meta = categoryMeta[article.category];
          const isOpen = selectedArticle === article.id;
          return (
            <div key={article.id}>
              <button onClick={() => setSelectedArticle(isOpen ? null : article.id)} className="w-full rounded-xl border border-zinc-200 bg-white p-4 text-left transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex items-start justify-between">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${meta?.color || 'bg-zinc-100 text-zinc-600'}`}>{meta?.icon}</div>
                  <ChevronRight className={`h-4 w-4 text-zinc-400 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-zinc-900 dark:text-white">{article.title}</h3>
                <p className="mt-1 text-xs text-zinc-500">{article.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge variant="primary" size="sm">{article.readTimeMinutes} min</Badge>
                  {article.tags.slice(0, 2).map((tag) => (
                    <Badge key={tag} variant="outline" size="sm">{tag}</Badge>
                  ))}
                </div>
              </button>
              {isOpen && (
                <div className="mt-2 rounded-xl border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
                  <ul className="space-y-2">
                    {article.content.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                        <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pink-100 text-xs font-medium text-pink-600 dark:bg-pink-900/40 dark:text-pink-400">{i + 1}</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
