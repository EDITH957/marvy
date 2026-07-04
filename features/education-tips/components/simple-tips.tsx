'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb, Heart, Baby, AlertTriangle, Utensils, Stethoscope } from 'lucide-react';

const journeyTips = [
  {
    stage: 'First Trimester (Weeks 1-12)',
    icon: <Heart className="h-4 w-4" />,
    color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/30',
    tips: [
      'Your baby\'s heart, brain, and spine begin to form in the first few weeks.',
      'Take 400mcg of folic acid daily to help prevent birth defects.',
      'Morning sickness is normal — eat small meals and stay hydrated.',
      'Avoid alcohol, smoking, and raw or undercooked foods.',
      'Book your first antenatal appointment as soon as you know you are pregnant.',
    ],
  },
  {
    stage: 'Second Trimester (Weeks 13-26)',
    icon: <Baby className="h-4 w-4" />,
    color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/30',
    tips: [
      'Your baby can hear your voice from week 18 — talk and sing to them.',
      'You may feel the first kicks between weeks 18-22. This is called quickening.',
      'An anomaly scan (weeks 18-22) checks your baby\'s development.',
      'Your energy often returns. Use this time to stay active and rest well.',
      'Sleep on your left side to improve blood flow to your baby.',
    ],
  },
  {
    stage: 'Third Trimester (Weeks 27-40)',
    icon: <Stethoscope className="h-4 w-4" />,
    color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/30',
    tips: [
      'Count your baby\'s kicks daily — you should feel 10 movements in 2 hours.',
      'Braxton Hicks contractions are normal. They feel like mild tightening.',
      'Pack your hospital bag by week 36 with items for you, baby, and your partner.',
      'Learn the signs of labor: regular pains, water breaking, or bloody show.',
      'Make a birth plan and discuss pain relief options with your doctor.',
    ],
  },
  {
    stage: 'Nutrition Throughout Pregnancy',
    icon: <Utensils className="h-4 w-4" />,
    color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30',
    tips: [
      'Protein: 71g daily — found in eggs, beans, lean meat, and nuts.',
      'Iron: 27mg daily — found in spinach, red meat, and fortified cereals.',
      'Calcium: 1000mg daily — found in milk, yogurt, cheese, and leafy greens.',
      'Omega-3 (DHA): 200-300mg daily — supports your baby\'s brain development.',
      'Drink 8-10 glasses of water daily to prevent dehydration and constipation.',
    ],
  },
  {
    stage: 'Warning Signs — Call Your Doctor',
    icon: <AlertTriangle className="h-4 w-4" />,
    color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/30',
    tips: [
      'Vaginal bleeding or gush of fluid (water breaking) at any stage.',
      'Severe headaches, blurry vision, or seeing spots — may signal high blood pressure.',
      'Pain or burning when urinating — could be a urinary tract infection.',
      'Sudden swelling in your face, hands, or feet — may be preeclampsia.',
      'Less than 10 baby movements in 2 hours after week 28.',
    ],
  },
  {
    stage: 'Postpartum & Baby Care',
    icon: <Heart className="h-4 w-4" />,
    color: 'text-pink-600 bg-pink-50 dark:bg-pink-950/30',
    tips: [
      'Start breastfeeding within the first hour after birth if you can.',
      'Your body needs rest — accept help and sleep when the baby sleeps.',
      'Vaginal bleeding after birth is normal and can last up to 6 weeks.',
      'Skin-to-skin contact helps your baby regulate temperature and bond with you.',
      'Attend your 6-week postnatal check-up to make sure you are healing well.',
    ],
  },
];

export function SimpleTips() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Lightbulb className="h-5 w-5 text-amber-500" />
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
          Your Maternal Journey Guide
        </h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {journeyTips.map((section) => (
          <Card key={section.stage}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${section.color}`}>
                  {section.icon}
                </span>
                {section.stage}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {section.tips.map((tip, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                  <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-pink-100 text-[10px] font-medium text-pink-600 dark:bg-pink-900/40 dark:text-pink-400">
                    {i + 1}
                  </span>
                  {tip}
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
