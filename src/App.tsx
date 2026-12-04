import { CourierOrderPage } from "@/pages/CourierOrderPage";
import { CustomerOrderPage, PaymentReturnPage } from "@/pages/CustomerOrderPage";
import { WorkspacePage } from "@/pages/WorkspacePage";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { CookieBanner } from "@/components/CookieBanner";
import { DemoGratuitePage } from "@/pages/DemoGratuitePage";
import { HomePage } from "@/pages/HomePage";
import { TarifsPage } from "@/pages/TarifsPage";
import { SolutionsPage } from "@/pages/SolutionsPage";
import { IntegrationsPage } from "@/pages/IntegrationsPage";
import { ConsoleDemoPage } from "@/pages/ConsoleDemoPage";
import {
  AboutPage,
  ContactPage,
  CreditsPricingPage,
  LegalPage,
  PartnersPage,
  ProductDetailPage,
  ResourcesPage,
} from "@/pages/ProductAndInfoPages";

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/demo-gratuite" element={<DemoGratuitePage />} />
          <Route path="/tarifs" element={<TarifsPage />} />
          <Route path="/tarifs-credits" element={<CreditsPricingPage />} />
          <Route path="/solutions" element={<SolutionsPage />} />
          <Route path="/solutions/*" element={<SolutionsPage />} />
          <Route path="/integrations" element={<IntegrationsPage />} />
          <Route path="/produits/:slug" element={<ProductDetailPage />} />
          <Route path="/partenaires" element={<PartnersPage />} />
          <Route path="/partenaires/*" element={<PartnersPage />} />
          <Route path="/ressources" element={<ResourcesPage section="Ressources" />} />
          <Route path="/ressources/blog" element={<ResourcesPage section="Blog" />} />
          <Route
            path="/ressources/documentation"
            element={<ResourcesPage section="Documentation" />}
          />
          <Route path="/ressources/cas-clients" element={<ResourcesPage section="Cas clients" />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/a-propos" element={<AboutPage />} />
          <Route path="/connexion" element={<WorkspacePage />} />
          <Route path="/espace" element={<WorkspacePage />} />
          <Route path="/commande/:token" element={<CustomerOrderPage />} />
          <Route path="/livraison/:token" element={<CourierOrderPage />} />
          <Route path="/paiement-retour" element={<PaymentReturnPage />} />
          <Route path="/console" element={<ConsoleDemoPage />} />
          <Route path="/cgu" element={<LegalPage kind="cgu" />} />
          <Route path="/confidentialite" element={<LegalPage kind="privacy" />} />
          <Route path="/politique-de-confidentialite" element={<LegalPage kind="privacy" />} />
          <Route path="*" element={<Navigate to="/demo-gratuite" replace />} />
        </Routes>
        <CookieBanner />
      </BrowserRouter>
    </ToastProvider>
  );
}
