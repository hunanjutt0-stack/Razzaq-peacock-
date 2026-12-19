import { useState } from "react";
import { AppProvider, useApp } from "./contexts/AppContext";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Brands } from "./components/Brands";
import { Collections } from "./components/Collections";
import { StudServices } from "./components/StudServices";
import { Pricing } from "./components/Pricing";
import { Footer } from "./components/Footer";
import { CollectionModal } from "./components/CollectionModal";
import { AuthModal } from "./components/AuthModal";
import { PaymentModal } from "./components/PaymentModal";
import { LogoutModal, PrivacyModal, ProfileModal, VerifiedModal } from "./components/InfoModals";
import { Chatbot } from "./components/Chatbot";
import { AdminPanel } from "./components/admin/AdminPanel";

function AppShell() {
  const { route } = useApp();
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
        <AdminPanel />
        <AuthModal />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F7] text-[#111111]">
      <Header />

      <main className="flex-1">
        <Hero />
        <Brands onSelectBloodline={handleSelectBloodline} />
        <Collections
          highlightedId={highlightedId}
          onClearHighlight={() => setHighlightedId(null)}
        />
        <StudServices />
        <Pricing />
      </main>

      <Footer />

      <CollectionModal />
      <AuthModal />
      <PaymentModal />
      <VerifiedModal />
      <LogoutModal />
      <ProfileModal />
      <PrivacyModal />
      <Chatbot />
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
