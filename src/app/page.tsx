import { Conti } from '@/components/conti/conti';
import { MotionProvider } from '@/components/motion-provider';
import { Reveal } from '@/components/reveal';
import { Ask } from '@/components/sections/ask';
import { Hero } from '@/components/sections/hero';
import { Match } from '@/components/sections/match';
import { Office } from '@/components/sections/office';
import { Privacy } from '@/components/sections/privacy';
import { Profit } from '@/components/sections/profit';
import { Record } from '@/components/sections/record';
import { Review } from '@/components/sections/review';
import { YourVisit } from '@/components/sections/your-visit';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { SmoothScroll } from '@/components/smooth-scroll';
import { VisitBar } from '@/components/visit/visit-bar';

export default function Home() {
  return (
    <MotionProvider>
      <Reveal />
      <SmoothScroll />
      <SiteHeader />
      <VisitBar />
      <main>
        <Hero />
        <Record />
        <Match />
        <Review />
        <Profit />
        <Ask />
        <Privacy />
        <Office />
        <YourVisit />
      </main>
      <SiteFooter />
      <Conti />
    </MotionProvider>
  );
}
