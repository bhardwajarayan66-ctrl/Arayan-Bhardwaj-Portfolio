import Navbar from './components/Navbar';
import HeroSection from './sections/HeroSection';
import AboutSection from './sections/AboutSection';
import ExperienceSection from './sections/ExperienceSection';
import ProjectsSection from './sections/ProjectsSection';
import SkillsSection from './sections/SkillsSection';
import EducationSection from './sections/EducationSection';
import BookingSection from './sections/BookingSection';
import ContactSection from './sections/ContactSection';
import Footer from './components/Footer';
import BookPage from './pages/BookPage';
import BookingActionPage from './pages/BookingActionPage';
import AdminPage from './pages/AdminPage';
import { NAV_LINKS } from './data/portfolioData';
import { useActiveSection } from './hooks/useActiveSection';
import { useRoute } from './lib/router';

const SECTION_IDS = [...NAV_LINKS.map((l) => l.id), 'book-meeting'];

function HomePage() {
  const activeSection = useActiveSection(SECTION_IDS);

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <Navbar activeSection={activeSection} />
      <main>
        <HeroSection />
        <AboutSection />
        <ExperienceSection />
        <ProjectsSection />
        <SkillsSection />
        <EducationSection />
        <BookingSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  const { pathname } = useRoute();
  const normalized = pathname.replace(/\/+$/, '') || '/';

  if (normalized === '/book') {
    return <BookPage />;
  }
  if (normalized === '/booking-action') {
    return <BookingActionPage />;
  }
  if (normalized === '/admin') {
    return <AdminPage />;
  }
  return <HomePage />;
}
