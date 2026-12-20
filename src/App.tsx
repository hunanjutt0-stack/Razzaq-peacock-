import { useState, type ReactNode } from "react";
import { AppProvider, useApp } from "./contexts/AppContext";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Brands } from "./components/Brands";
import { Collections } from "./components/Collections";
import { StudServices } from "./components/StudServices";
import { Pricing } from "./components/Pricing";
import { Footer } from "./components/Footer";
import {
  AboutSection,
  AnnouncementBar,
  DeliverySection,
  GallerySection,
  TestimonialsSection,
} from "./components/StorefrontSections";
import { CollectionModal } from "./components/CollectionModal";
import { AuthModal } from "./components/AuthModal";
import { PaymentModal } from "./components/PaymentModal";
import { LogoutModal, PrivacyModal, ProfileModal, VerifiedModal } from "./components/InfoModals";
import { Chatbot } from "./components/Chatbot";
import { AdminPanel } from "./components/admin/AdminPanel";
import {
  Banner300x250AdSlot,
  NativeBannerAdSlot,
  SocialBarAdController,
} from "./components/AdsterraSlots";
import type { SectionKey } from "./types/siteConfig";

function AppShell() {
  const { route, siteConfig } = useApp();
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const handleSelectBloodline = (collectionId: string) => {
    setHighlightedId(collectionId);
    const el = document.getElementById(`collection-${collectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      document.getElementById("collections")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  if (route === "/admin") {
    return (
      <>
        <SocialBarAdController />
        <AdminPanel />
        <AuthModal />
      </>
    );
  }

  const sectionMap: Partial<Record<SectionKey, ReactNode>> = {
    hero: <Hero key="hero" />,
    bloodlines: <Brands key="bloodlines" onSelectBloodline={handleSelectBloodline} />,
    collections: (
      <div key="collections-wrap">
        <Collections
          highlightedId={highlightedId}
          onClearHighlight={() => setHighlightedId(null)}
        />
        <NativeBannerAdSlot />
      </div>
    ),
    about: <AboutSection key="about" />,
    delivery: <DeliverySection key="delivery" />,
    gallery: <GallerySection key="gallery" />,
    testimonials: <TestimonialsSection key="testimonials" />,
    studServices: <StudServices key="studServices" />,
    pricing: <Pricing key="pricing" />,
  };

  const orderedBodySections = siteConfig.sections.order
    .filter((key) => key !== "footer" && key !== "juttAi" && key !== "gallery")
    .filter((key) => siteConfig.sections.enabled[key])
    .map((key) => sectionMap[key])
    .filter(Boolean);

  return (
    <div
      data-rjb-app-root="true"
      className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col"
      style={{ backgroundColor: "var(--surface)", color: "var(--text)" }}
    >
      <AnnouncementBar />
      <Header />

      <main className="flex-1 w-full max-w-full overflow-x-hidden">
        {route === "/gallery" ? <GallerySection /> : orderedBodySections}
        <Banner300x250AdSlot />
      </main>

      {siteConfig.sections.enabled.footer && <Footer />}

      <CollectionModal />
      <AuthModal />
      <PaymentModal />
      <VerifiedModal />
      <LogoutModal />
      <ProfileModal />
      <PrivacyModal />
      <Chatbot />
      <SocialBarAdController />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
