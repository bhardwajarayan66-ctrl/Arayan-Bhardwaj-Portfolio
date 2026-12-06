import { Calendar } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Reveal from '../components/Reveal';
import BookingScheduler from '../components/BookingScheduler';
import ShareBookingLinkBar from '../components/ShareBookingLinkBar';

export default function BookingSection() {
  return (
    <section
      id="book-meeting"
      className="border-b border-white/[0.07] bg-[#09090b] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Book a Meeting"
            title="Let's Schedule a Conversation"
            subtitle="Interested in discussing opportunities, collaborations or projects? Choose a convenient time and send me a meeting request."
            icon={Calendar}
            align="center"
          />
        </Reveal>

        <Reveal delay={80} className="mx-auto mt-10 max-w-4xl space-y-5">
          <ShareBookingLinkBar showOpenButton />
          <BookingScheduler />
        </Reveal>
      </div>
    </section>
  );
}
