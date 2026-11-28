import React, { useState, useEffect, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProductsSection from './components/ProductsSection';
import SolutionsSection from './components/SolutionsSection';
import PortfolioSection from './components/PortfolioSection';
import BeforeAfterSection from './components/BeforeAfterSection';
import BundlingSection from './components/BundlingSection';
import RealSampleGallery from './components/RealSampleGallery';
import TestimonialsSection from './components/TestimonialsSection';
import BlogSection from './components/BlogSection';
import FAQSection from './components/FAQSection';
import WhyPacknesiaSection from './components/WhyPacknesiaSection';
import CoverageSection from './components/CoverageSection';
import Footer from './components/Footer';

// Code-split Interactive & Admin Modals
const ProductModal = lazy(() => import('./components/ProductModal'));
const AdvisorModal = lazy(() => import('./components/AdvisorModal'));
const PortfolioModal = lazy(() => import('./components/PortfolioModal'));
const ConsultationModal = lazy(() => import('./components/ConsultationModal'));
const ProcessVideoModal = lazy(() => import('./components/ProcessVideoModal'));
const SearchModal = lazy(() => import('./components/SearchModal'));
const ArticleModal = lazy(() => import('./components/ArticleModal'));
const AdminBlogModal = lazy(() => import('./components/AdminBlogModal'));

// Blog Data persistence
import { getSavedArticles } from './data/blogData';

// Floating WhatsApp & Mobile Navigation
import { MessageCircle } from 'lucide-react';
import MobileBottomBar from './components/MobileBottomBar';

export default function App() {
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [selectedPortfolioId, setSelectedPortfolioId] = useState(null);
  const [isAdvisorOpen, setIsAdvisorOpen] = useState(false);
  const [initialAdvisorSolution, setInitialAdvisorSolution] = useState('');
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  const [isProcessVideoOpen, setIsProcessVideoOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Blog / Article states
  const [articles, setArticles] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [isAdminBlogOpen, setIsAdminBlogOpen] = useState(false);

  const loadAllArticles = () => {
    setArticles(getSavedArticles());
  };

  useEffect(() => {
    loadAllArticles();

    const syncStateFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const modal = params.get('modal');
      const id = params.get('id');
      const adminParam = params.get('admin');
      const articleSlug = params.get('article');

      setSelectedProductId(modal === 'product' ? (id || 'food-box') : null);
      setIsAdvisorOpen(modal === 'advisor');
      setIsConsultationOpen(modal === 'consultation');
      setIsProcessVideoOpen(modal === 'video');
      setSelectedPortfolioId(modal === 'portfolio' ? (id || 'good-coffee') : null);

      if (
        (modal === 'admin' || adminParam === 'true') &&
        (import.meta.env.DEV || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
      ) {
        setIsAdminBlogOpen(true);
      } else {
        setIsAdminBlogOpen(false);
      }

      if (articleSlug) {
        const all = getSavedArticles();
        const found = all.find((a) => a.slug === articleSlug || a.id === articleSlug);
        setSelectedArticle(found || null);
      } else {
        setSelectedArticle(null);
      }
    };

    syncStateFromUrl();
    window.addEventListener('popstate', syncStateFromUrl);
    return () => window.removeEventListener('popstate', syncStateFromUrl);
  }, []);

  const updateUrlParams = (newParams) => {
    const url = new URL(window.location.href);
    url.search = '';
    Object.entries(newParams).forEach(([k, v]) => {
      if (v) url.searchParams.set(k, v);
    });
    if (url.search !== window.location.search) {
      window.history.pushState({}, '', url.pathname + url.search + url.hash);
    }
  };

  const clearModalUrl = () => {
    if (window.location.search) {
      window.history.pushState({}, '', window.location.pathname + window.location.hash);
    }
  };

  const handleSelectProduct = (productId) => {
    setSelectedProductId(productId);
    updateUrlParams({ modal: 'product', id: productId });
  };

  const handleSelectPortfolio = (portfolioId) => {
    setSelectedPortfolioId(portfolioId);
    updateUrlParams({ modal: 'portfolio', id: portfolioId });
  };

  const handleSelectArticle = (art) => {
    setSelectedArticle(art);
    if (art?.slug) updateUrlParams({ article: art.slug });
  };

  const handleExploreProducts = () => {
    const el = document.getElementById('products-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectSolution = (solutionName) => {
    setInitialAdvisorSolution(solutionName || '');
    setIsAdvisorOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FDFDFE] text-[#0E1D33] flex flex-col selection:bg-brand-orange selection:text-white pb-24 md:pb-0">
      {/* Top Navbar */}
      <Navbar
        onOpenConsultation={() => setIsConsultationOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onSelectProduct={handleSelectProduct}
        onSelectSolution={handleSelectSolution}
      />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* Hero Section */}
        <Hero
          onExploreProducts={handleExploreProducts}
          onWatchProcess={() => setIsProcessVideoOpen(true)}
        />

        {/* Products Section */}
        <ProductsSection onSelectProduct={handleSelectProduct} />

        {/* Solutions Section */}
        <SolutionsSection
          onOpenAdvisor={() => setIsAdvisorOpen(true)}
          onSelectSolution={handleSelectSolution}
        />

        {/* Portfolio Section */}
        <PortfolioSection
          onSelectPortfolio={handleSelectPortfolio}
          onViewAll={() => {
            const el = document.getElementById('samples-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* Before vs After Packaging Transformation Slider */}
        <BeforeAfterSection onOpenConsultation={() => setIsConsultationOpen(true)} />

        {/* F&B Business Bundling Packages (AOV Booster) */}
        <BundlingSection onOpenConsultation={() => setIsConsultationOpen(true)} />

        {/* Real Factory Printing Samples & Quality Proof Gallery */}
        <RealSampleGallery onOpenConsultation={() => setIsConsultationOpen(true)} />

        {/* Client Reviews & Rating Section (SEO Social Proof) */}
        <TestimonialsSection onOpenConsultation={() => setIsConsultationOpen(true)} />

        {/* Public Blog Section */}
        <BlogSection
          articles={articles}
          onSelectArticle={handleSelectArticle}
        />

        {/* SEO FAQ Section */}
        <FAQSection onOpenConsultation={() => setIsConsultationOpen(true)} />

        {/* Why Packnesia & CTA Section */}
        <WhyPacknesiaSection
          onOpenConsultation={() => setIsConsultationOpen(true)}
        />

        {/* Local SEO & Indonesian Coverage Section */}
        <CoverageSection
          onOpenConsultation={() => setIsConsultationOpen(true)}
        />
      </main>

      {/* Footer */}
      <Footer
        onOpenConsultation={() => setIsConsultationOpen(true)}
      />

      {/* Floating WhatsApp Quick Action Button (Desktop & Tablet) */}
      <a
        href="https://wa.me/6287892251216?text=Halo%20Packnesia,%20saya%20tertarik%20untuk%20konsultasi%20custom%20packaging%20untuk%20bisnis%20saya"
        target="_blank"
        rel="noreferrer"
        aria-label="Chat WhatsApp"
        className="hidden md:flex fixed bottom-6 right-6 z-40 bg-[#25D366] hover:bg-[#20BD5A] text-white px-5 py-3 rounded-full shadow-lg items-center gap-2 transition-colors duration-200"
      >
        <MessageCircle className="w-5 h-5 fill-white" />
        <span className="font-bold text-sm">
          Konsultasi via WhatsApp
        </span>
      </a>

      {/* Mobile Sticky Bottom Quick-Bar (Mobile Ergonomics) */}
      <MobileBottomBar
        onOpenConsultation={() => setIsConsultationOpen(true)}
        onOpenAdvisor={() => setIsAdvisorOpen(true)}
      />

      {/* Interactive Modals (Lazy-loaded on demand) */}
      <Suspense fallback={null}>
        {selectedProductId && (
          <ProductModal
            productId={selectedProductId}
            onClose={() => {
              setSelectedProductId(null);
              clearModalUrl();
            }}
            onOpenAdvisor={() => {
              clearModalUrl();
              setIsAdvisorOpen(true);
            }}
          />
        )}

        {isAdvisorOpen && (
          <AdvisorModal
            isOpen={isAdvisorOpen}
            initialSolution={initialAdvisorSolution}
            onClose={() => {
              setIsAdvisorOpen(false);
              setInitialAdvisorSolution('');
              clearModalUrl();
            }}
          />
        )}

        {selectedPortfolioId && (
          <PortfolioModal
            itemId={selectedPortfolioId}
            onClose={() => {
              setSelectedPortfolioId(null);
              clearModalUrl();
            }}
          />
        )}

        {isConsultationOpen && (
          <ConsultationModal
            isOpen={isConsultationOpen}
            onClose={() => {
              setIsConsultationOpen(false);
              clearModalUrl();
            }}
          />
        )}

        {isProcessVideoOpen && (
          <ProcessVideoModal
            isOpen={isProcessVideoOpen}
            onClose={() => {
              setIsProcessVideoOpen(false);
              clearModalUrl();
            }}
            onOpenConsultation={() => setIsConsultationOpen(true)}
          />
        )}

        {isSearchOpen && (
          <SearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {selectedArticle && (
          <ArticleModal
            article={selectedArticle}
            onClose={() => {
              setSelectedArticle(null);
              clearModalUrl();
            }}
            onOpenConsultation={() => setIsConsultationOpen(true)}
          />
        )}

        {isAdminBlogOpen && (
          <AdminBlogModal
            isOpen={isAdminBlogOpen}
            onClose={() => setIsAdminBlogOpen(false)}
            onArticleSaved={loadAllArticles}
            onPreviewArticle={(art) => setSelectedArticle(art)}
          />
        )}
      </Suspense>
    </div>
  );
}
