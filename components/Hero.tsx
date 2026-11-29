import AmbassadorMiniBlock from '@/components/AmbassadorMiniBlock';
import Image from 'next/image';

const episodes = [
  '1 Episode: History of Barbering',
  '2 Episode: Tools',
  '3 Episode: Honing & Stropping',
  '4 Episode: Shaving',
  '5 Episode: Clipping',
  '6 Episode: Trims',
  '7 Episode: Drying. Beard trim. Home Edition',
  '8 Episode: Cosmetics, Facial/Scalp treatment',
  '9 Episode: Sanitation. Chemistry. First aid kit',
  '10 Episode: Ethics & Salesmanship. In-Shop behavior',
  '11 Episode: Signature haircuts',
  'Special Episode: Business & Definitions of craftsmanship',
];

export default function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]">
      <div className="pointer-events-none absolute left-1/2 top-[88px] sm:top-24 md:top-28 z-0 aspect-[3/2] w-[min(150vw,936px)] -translate-x-1/2 opacity-[0.14] mix-blend-multiply">
        <Image
          src="/ambassadors/blueprint-coat-of-arms.png"
          alt=""
          aria-hidden="true"
          fill
          className="object-contain"
          sizes="(max-width: 640px) 90vw, 560px"
        />
      </div>

      <div className="container mx-auto px-6 md:px-12 flex-grow flex flex-col items-center justify-center pt-48 pb-12 md:pt-56 md:pb-16 text-center relative z-10">
        <div className="max-w-6xl flex flex-col items-center">
          <p className="text-sm sm:text-base md:text-lg font-black uppercase tracking-[0.3em] text-foreground mb-6">
            Traditional Barber Academy
          </p>

          <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl xl:text-8xl font-black text-foreground mb-6 tracking-tighter leading-[0.95] uppercase text-balance">
            Complete Profession <span className="text-accent">Online</span>
          </h1>

          <div className="w-20 sm:w-28 h-1 bg-accent mb-6" />

          <p className="text-foreground/80 font-medium text-base sm:text-lg md:text-2xl max-w-4xl mb-10 leading-relaxed text-balance">
            Designed for <strong className="text-foreground">Experienced barbers</strong> elevating their craft, <strong className="text-foreground">Beginners</strong> mastering the profession, and <strong className="text-foreground">Men</strong> developing the habit of self-care.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="/plans"
              className="bg-primary text-background border-2 border-foreground px-10 py-5 md:px-12 md:py-6 text-lg md:text-xl font-black uppercase tracking-widest hover:bg-accent transition-colors shadow-[6px_6px_0_0_#17193b]"
            >
              Join Academy
            </a>
            <a
              href="#courses"
              className="bg-background border-2 border-foreground text-foreground px-6 py-3.5 text-sm font-bold uppercase tracking-widest hover:bg-foreground hover:text-background transition-colors shadow-[4px_4px_0_0_#17193b]"
            >
              Blueprint Contents
            </a>
          </div>

          <AmbassadorMiniBlock />
        </div>
      </div>

      <div className="w-full bg-background border-y-4 border-foreground py-4 flex items-center shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="flex animate-marquee whitespace-nowrap min-w-full">
          {[...Array(4)].map((_, containerIndex) => (
            <div key={containerIndex} className="flex items-center shrink-0">
              {episodes.map((episode, index) => (
                <div key={`${containerIndex}-${index}`} className="flex items-center mx-8 gap-4">
                  <span className="text-sm font-bold text-foreground uppercase tracking-widest">{episode}</span>
                  <span className="text-accent text-xl ml-4">•</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
