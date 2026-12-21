'use client';

import { useEffect, useState } from 'react';
import { CoverageAndPreviewSection } from '@/components/home/coverage-and-preview-section';
import { CtaSection } from '@/components/home/cta-section';
import { DynamicCategoriesSection } from '@/components/home/dynamic-categories-section';
import { HeroSection } from '@/components/home/hero-section';
import { HowItWorksSection } from '@/components/home/how-it-works-section';
import { RecyclingAwarenessSection } from '@/components/home/recycling-awareness-section';
import { WhyChooseSection } from '@/components/home/why-choose-section';
import { PublicShell } from '@/components/layout/public-shell';
import { publicApi } from '@/lib/api';
import type { RecyclingCenter, ServiceArea, WasteCategory } from '@/types';

export default function HomePage() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    Promise.all([
      publicApi.getCategories().catch(() => ({ data: [] as WasteCategory[] })),
      publicApi.getAreas().catch(() => ({ data: [] as ServiceArea[] })),
      publicApi
        .getRecyclingCenters()
        .catch(() => ({ data: [] as RecyclingCenter[] })),
    ]).then(([catRes, areaRes, centerRes]) => {
      if (!active) return;
      setCategories(catRes.data);
      setAreas(areaRes.data);
      setCenters(centerRes.data);
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <PublicShell>
      {/* 1. 3-Slide Ken Burns Hero + Lime Trust Strip + Stream Lookup */}
      <HeroSection categories={categories} areas={areas} />

      {/* 2. Dynamic Active Waste Categories from MongoDB (Eco-Mist Surface) */}
      <DynamicCategoriesSection categories={categories} isLoading={isLoading} />

      {/* 3. Why Choose NexWaste Split + Forest Impact Counter Bar + Hover-Flip Sectors */}
      <WhyChooseSection />

      {/* 4. How It Works + Animated Moving Truck Journey Track */}
      <HowItWorksSection />

      {/* 5. Recycling Awareness (Uncropped 16:9 Showcase + Recovery Metrics) */}
      <RecyclingAwarenessSection />

      {/* 6. Interactive Coverage Map + 3-Role Workspace Preview + Working Testimonials */}
      <CoverageAndPreviewSection areas={areas} centers={centers} />

      {/* 7. Flagship Call-To-Action & Instant Pickup Estimator */}
      <CtaSection categories={categories} areas={areas} />
    </PublicShell>
  );
}
