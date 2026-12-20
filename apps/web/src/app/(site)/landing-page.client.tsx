"use client";

import { HOME_BLOCK_KINDS, cloneHomeBlockTemplate } from "@pv-erp/shared/home-block-templates";
import { useMemo } from "react";
import { usePreloadedQuery, useQuery } from "convex/react";
import type { Preloaded } from "convex/react";
import { api } from "@pv-erp/backend/convex/_generated/api";
import SectionAnchor from "@/components/layout/SectionAnchor";
import HeroSection from "@/components/sections/HeroSection";
import BusinessPainPointsSection from "@/components/sections/BusinessPainPointsSection";
import ChallengesSolutionSection from "@/components/sections/ChallengesSolutionSection";
import ERPPreviewSection from "@/components/sections/ERPPreviewSection";
import KeyFeaturesSection from "@/components/sections/KeyFeaturesSection";
import BenefitsSection from "@/components/sections/BenefitsSection";
import ImplementationTimelineSection from "@/components/sections/ImplementationTimelineSection";
import QuickCTASection from "@/components/sections/QuickCTASection";
import type { HomeBlockKind } from "@pv-erp/shared/home-block-templates";
import type { ComponentType } from "react";

type HomepageBlock = {
  _id: string | { toString(): string };
  kind: string;
  label?: string;
  data?: Record<string, unknown>;
};

const FALLBACK_BLOCKS: HomepageBlock[] = HOME_BLOCK_KINDS.map((kind) => ({
  _id: `fallback-${kind}`,
  kind,
  data: cloneHomeBlockTemplate(kind),
})) as HomepageBlock[];

const BLOCK_COMPONENTS: Record<HomeBlockKind, ComponentType<any>> = {
  hero: HeroSection,
  painPoints: BusinessPainPointsSection,
  challenges: ChallengesSolutionSection,
  erpPreview: ERPPreviewSection,
  keyFeatures: KeyFeaturesSection,
  benefits: BenefitsSection,
  implementationTimeline: ImplementationTimelineSection,
  quickCta: QuickCTASection,
};

const BLOCK_ANCHORS: Partial<Record<HomeBlockKind, string>> = {
  hero: "gioi-thieu",
  painPoints: "dat-van-de",
  challenges: "giai-phap",
  erpPreview: "chuc-nang",
  keyFeatures: "tinh-nang",
  benefits: "loi-ich",
  implementationTimeline: "hanh-trinh",
  quickCta: "lien-he",
};

function isHomeBlockKind(kind: string): kind is HomeBlockKind {
  return kind in BLOCK_COMPONENTS;
}

function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

function getAnchorId(block: HomepageBlock): string | undefined {
  const data = (block.data ?? {}) as Record<string, unknown>;
  const dataAnchor = typeof data.anchor === "string" ? data.anchor : undefined;
  const labelAnchor = typeof block.label === "string" ? block.label : undefined;
  const fallbackAnchor = isHomeBlockKind(block.kind) ? BLOCK_ANCHORS[block.kind] : undefined;
  const source =
    (dataAnchor && dataAnchor.trim().length > 0 ? dataAnchor : undefined) ??
    (labelAnchor && labelAnchor.trim().length > 0 ? labelAnchor : undefined) ??
    fallbackAnchor;
  return source ? slugify(source.trim()) : undefined;
}

type HomepageData = {
  blocks?: ReadonlyArray<HomepageBlock>;
};

type LandingPageClientProps = {
  preloadedHomepage?: Preloaded<typeof api.homepage.getHomepage> | null;
};

function LandingPageContent({ homepage }: { homepage: HomepageData | undefined }) {
  const contentBlocks = useMemo(() => {
    if (homepage === undefined) {
      return null;
    }
    const blocks = (homepage.blocks ?? []) as HomepageBlock[];
    if (blocks.length === 0) {
      return FALLBACK_BLOCKS;
    }
    return blocks;
  }, [homepage]);

  if (contentBlocks === null) {
    return <div className="min-h-screen bg-white" aria-busy="true" />;
  }

  return (
    <>
      {contentBlocks.map((block) => {
        if (!isHomeBlockKind(block.kind)) {
          return null;
        }

        const Component = BLOCK_COMPONENTS[block.kind];
        const anchorId = getAnchorId(block);
        const key = typeof block._id === "string" ? block._id : block._id.toString();
        const props: Record<string, unknown> = {
          data: block.data as Record<string, unknown>,
        };

        if (block.kind === "quickCta") {
          props.anchorId = anchorId;
        }

        return (
          <section key={key} className="relative">
            {anchorId && block.kind !== "quickCta" ? <SectionAnchor id={anchorId} /> : null}
            <Component {...props} />
          </section>
        );
      })}
    </>
  );
}

function PreloadedLandingPage({
  preloadedHomepage,
}: {
  preloadedHomepage: Preloaded<typeof api.homepage.getHomepage>;
}) {
  const homepage = usePreloadedQuery(preloadedHomepage);
  return <LandingPageContent homepage={homepage} />;
}

function ClientLandingPage() {
  const homepage = useQuery(api.homepage.getHomepage, { slug: "home" });
  return <LandingPageContent homepage={homepage} />;
}

export default function LandingPageClient({ preloadedHomepage }: LandingPageClientProps) {
  if (preloadedHomepage) {
    return <PreloadedLandingPage preloadedHomepage={preloadedHomepage} />;
  }

  return <ClientLandingPage />;
}
