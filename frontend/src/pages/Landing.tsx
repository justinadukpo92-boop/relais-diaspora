import Header from '../components/landing/Header';
import Hero from '../components/landing/Hero';
import Services from '../components/landing/Services';
import Problem from '../components/landing/Problem';
import Solution from '../components/landing/Solution';
import Security from '../components/landing/Security';
import Steps from '../components/landing/Steps';
import Audiences from '../components/landing/Audiences';
import SocialProof from '../components/landing/SocialProof';
import Testimonials from '../components/landing/Testimonials';
import Faq from '../components/landing/Faq';
import FinalCta from '../components/landing/FinalCta';
import Footer from '../components/landing/Footer';

export default function Landing() {
  return (
    <div className="landing min-h-screen bg-ivory-50 font-sans text-ink-900 antialiased">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-amber-500 focus:px-5 focus:py-2.5 focus:font-semibold focus:text-ink-900 focus:shadow-lg"
      >
        Aller au contenu
      </a>
      <Header />
      <main id="contenu">
        <Hero />
        <Services />
        <Problem />
        <Solution />
        <Security />
        <Steps />
        <Audiences />
        <SocialProof />
        <Testimonials />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
