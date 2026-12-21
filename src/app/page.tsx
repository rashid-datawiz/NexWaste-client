'use client';

import { useEffect, useState } from 'react';
import { CoverageAndPreviewSection } from '@/components/home/coverage-and-preview-section';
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
      {/* Section 1: Hero + Overlapping Floating Glass Search */}
      <HeroSection categories={categories} areas={areas} />

      {/* Section 2: Dynamic Active Waste Categories from MongoDB */}
      <DynamicCategoriesSection categories={categories} isLoading={isLoading} />

      {/* Section 4: How It Works (5-Step Connected Pipeline) */}
      <HowItWorksSection />

      {/* Section 3: Why Choose Us + Reliability Band + Governance Cards */}
      <WhyChooseSection />

      {/* Section 5: Recycling Awareness */}
      <RecyclingAwarenessSection />

      {/* Section 6: Two Additional Sections (Interactive Coverage Map + 3-Role Workspace Preview) */}
      <CoverageAndPreviewSection areas={areas} centers={centers} />
    </PublicShell>
  );
}
