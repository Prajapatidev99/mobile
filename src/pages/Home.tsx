import { Helmet } from "react-helmet-async";
import Header from "../components/Header";
import Hero from "../components/Hero";
import USPs from "../components/USPs";
import Services from "../components/Services";
import Brands from "../components/Brands";
import Process from "../components/Process";
import Reviews from "../components/Reviews";
import FAQ from "../components/FAQ";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>Doorstep Mobile Repair in Ahmedabad | NearMobileRepair</title>
        <meta name="description" content="Get professional doorstep mobile repair services in Ahmedabad. Affordable, quick, and reliable combo and battery replacements directly at your home." />
        <meta name="keywords" content="mobile repair ahmedabad, doorstep phone repair, screen replacement ahmedabad, mobile battery repair, iphone repair ahmedabad, samsung repair ahmedabad" />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Doorstep Mobile Repair in Ahmedabad | NearMobileRepair" />
        <meta property="og:description" content="Affordable & professional doorstep mobile repair in Ahmedabad. Instant price check and booking on WhatsApp." />
        
        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:title" content="Doorstep Mobile Repair in Ahmedabad | NearMobileRepair" />
        <meta property="twitter:description" content="Book expert doorstep mobile repair across Ahmedabad today. Instant quote and reliable service." />
      </Helmet>
      <Header />
      <main>
        <Hero />
        <USPs />
        <Services />
        <Brands />
        <Process />
        <Reviews />
        <FAQ />
      </main>
      <Footer />
      
      {/* Floating WhatsApp CTA */}
      <a 
        href="https://wa.me/919974221322" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 bg-green-500 text-white p-4 rounded-full shadow-2xl hover:bg-green-600 transition-colors z-50 flex items-center justify-center animate-bounce"
        style={{ animationDuration: '2s' }}
      >
        {/* Simple WhatsApp-like icon using SVG, since Lucide doesn't have exact WhatsApp */}
        <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="css-i6dzq1">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
        </svg>
      </a>
    </div>
  );
}
