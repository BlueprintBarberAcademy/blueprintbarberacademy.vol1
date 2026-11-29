'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

const ambassadors = [
  { image: '/ambassadors/poland.png', name: 'Mikolaj M.', country: 'Poland' },
  { image: '/ambassadors/mexico.png', name: 'Jordi', country: 'Mexico' },
  { image: '/ambassadors/netherlands.png', name: 'Duncan B.', country: 'Netherlands' },
  { image: '/ambassadors/usa.png', name: 'Mauricio M.', country: 'USA' },
  { image: '/ambassadors/australia.png', name: 'Vladyslav S.', country: 'Australia' },
  { image: '/ambassadors/south korea.png', name: 'Zay', country: 'South Korea' },
  { image: '/ambassadors/argentina.png', name: 'Ivan-David G.', country: 'Argentina' },
  { image: '/ambassadors/brasil.png', name: 'Juliano N.', country: 'Brazil' },
];

export default function AmbassadorMiniBlock() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((current) => (current + 1) % ambassadors.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="mt-7 w-full max-w-[170px] sm:max-w-[190px] flex flex-col items-center">
      <a
        href="/ambassador-program"
        className="mb-1 flex flex-col items-center text-accent animate-bounce"
        aria-label="Join the Ambassador Program"
      >
        <span className="text-[8px] font-black uppercase tracking-widest">Click Here</span>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </a>

      <a
        href="/ambassador-program"
        className="w-full max-w-[280px] sm:max-w-[300px] bg-accent text-background border-2 border-foreground px-2 py-2 text-[9px] font-black uppercase tracking-widest text-center shadow-[3px_3px_0_0_#17193b] hover:-translate-y-0.5 transition-transform"
      >
        Ambassador Program Open
      </a>

      <div className="relative mt-2 aspect-[3/4] w-full overflow-hidden border-2 border-foreground shadow-[5px_5px_0_0_#17193b]">
        {ambassadors.map((ambassador, index) => (
          <div
            key={ambassador.name}
            className={`absolute inset-0 transition-opacity duration-500 ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Image
              src={ambassador.image}
              alt={`${ambassador.name}, ${ambassador.country}`}
              fill
              className="object-cover object-top"
              sizes="190px"
            />
            <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
          </div>
        ))}

        <div className="absolute bottom-0 left-0 right-0 z-10 p-3">
          <p className="text-white text-sm font-serif font-black uppercase tracking-tight leading-none mb-1">
            {ambassadors[currentSlide].name}
          </p>
          <p className="text-white/60 text-[8px] font-bold uppercase tracking-[0.2em]">
            {ambassadors[currentSlide].country}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center gap-1 mt-2" aria-label="Choose an ambassador">
        {ambassadors.map((ambassador, index) => (
          <button
            key={ambassador.name}
            type="button"
            onClick={() => setCurrentSlide(index)}
            aria-label={`Show ${ambassador.name}`}
            aria-current={index === currentSlide}
            className={`h-[3px] transition-all duration-300 ${
              index === currentSlide ? 'w-4 bg-accent' : 'w-1.5 bg-foreground/20 hover:bg-foreground/40'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
