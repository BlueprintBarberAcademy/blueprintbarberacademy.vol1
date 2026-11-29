import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Check } from 'lucide-react';
import { formatEurPrice, paidPlans } from '@/lib/plans';

const freePlan = {
  id: 'for-men',
  name: 'For Men',
  price: 'FREE',
  period: 'forever',
  desc: 'A blog for men about grooming, self-care, and lifestyle. No payment needed — just show up.',
  features: [
    "Men's grooming blog",
    'Home shaving & haircut guides',
    'Lifestyle & self-care tips',
    'No professional modules',
  ],
  cta: 'Visit Blog',
  href: '/blog',
};

const plans = [...paidPlans, freePlan];

export default function Plans() {
  return (
    <main className="min-h-screen bg-background pt-24 overflow-x-hidden">
      <Header />

      {/* Hero */}
      <section className="py-16 md:py-24 border-b-2 border-foreground relative overflow-hidden bg-secondary">
        <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(45deg, var(--foreground) 0, var(--foreground) 2px, transparent 0, transparent 20px)', backgroundSize: '30px 30px' }}></div>

        <div className="container mx-auto px-6 md:px-12 relative z-10 flex flex-col items-center text-center">
          <div className="max-w-3xl flex flex-col items-center">
            <h1 className="text-5xl md:text-7xl font-serif font-black text-foreground mb-6 uppercase tracking-tighter leading-none">
              Choose Your Path
            </h1>
            <p className="text-sm md:text-base font-black uppercase tracking-[0.2em] text-accent mt-2">
              Permanent academy access
            </p>
          </div>
        </div>
      </section>

      {/* Plans grid */}
      <section className="py-24 bg-background relative">
        <div className="container mx-auto px-6 lg:px-12">

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 max-w-7xl mx-auto items-stretch">
            {plans.map((plan) => {
              const isFree = plan.id === 'for-men';
              const isMember = plan.id === 'member';
              const isAmbassador = plan.id === 'ambassador';
              const href = isFree ? freePlan.href : `/checkout?plan=${plan.id}`;
              const description = 'episodes' in plan
                ? `${plan.episodes} of permanent academy access.`
                : plan.desc;
              const cta = isFree
                ? freePlan.cta
                : isAmbassador
                  ? 'Get Ambassador Access'
                  : 'Get Access';
              return (
              <div
                key={plan.id}
                className={`flex flex-col border-4 border-foreground p-7 relative transition-all duration-300 hover:-translate-y-1 ${
                  isMember
                    ? 'bg-foreground text-background shadow-[8px_8px_0_0_#17193b]'
                    : isAmbassador
                      ? 'bg-accent text-background shadow-[8px_8px_0_0_#17193b]'
                      : 'bg-background text-foreground shadow-[8px_8px_0_0_#17193b] hover:shadow-[12px_12px_0_0_#17193b]'
                }`}
              >
                {'badge' in plan && plan.badge && (
                  <div className={`absolute -top-5 left-1/2 -translate-x-1/2 px-5 py-1.5 text-xs font-black uppercase tracking-widest border-2 border-foreground whitespace-nowrap ${isAmbassador ? 'bg-foreground text-background' : 'bg-accent text-background'}`}>
                    {plan.badge}
                  </div>
                )}

                {/* Plan name */}
                <h3 className="text-2xl font-black font-serif uppercase tracking-wider mb-2 text-center">
                  {plan.name}
                </h3>

                {'episodes' in plan && (
                  <p className={`text-center text-xs font-black uppercase tracking-widest mb-4 ${isMember || isAmbassador ? 'text-background/70' : 'text-foreground/50'}`}>
                    {plan.episodes}
                  </p>
                )}

                {/* Description */}
                <p className={`text-sm font-medium mb-6 leading-relaxed ${isMember || isAmbassador ? 'text-background/85' : 'text-foreground/60'}`}>
                  {description}
                </p>

                {/* Price */}
                <div className="mb-2 flex items-baseline gap-2">
                  <span className="text-5xl font-black font-serif leading-none">
                    {'priceEur' in plan ? formatEurPrice(plan.priceEur) : plan.price}
                  </span>
                  <span className={`text-xs font-bold uppercase tracking-widest ${isMember || isAmbassador ? 'text-background/70' : 'text-foreground/40'}`}>
                    / {'period' in plan ? plan.period : 'lifetime'}
                  </span>
                </div>
                <div className="mb-6" />

                {/* Divider */}
                <div className={`h-[2px] w-full mb-6 ${isMember ? 'bg-background/15' : 'bg-foreground/10'}`} />

                {/* Features */}
                <ul className="space-y-3 mb-8 flex-grow">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${isAmbassador ? 'text-background' : isMember ? 'text-accent' : 'text-foreground'}`}
                        strokeWidth={3}
                      />
                      <span className={`text-sm font-bold leading-snug ${isMember || isAmbassador ? 'text-background/90' : 'text-foreground/80'}`}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <a
                  href={href}
                  className={`mt-auto block w-full py-4 text-center text-sm font-black uppercase tracking-widest border-2 transition-colors ${
                    isMember
                      ? 'bg-accent text-background border-accent hover:bg-background hover:text-foreground'
                      : isAmbassador
                        ? 'bg-foreground text-background border-foreground hover:bg-background hover:text-foreground'
                        : isFree
                          ? 'bg-background text-foreground border-foreground hover:bg-foreground hover:text-background'
                          : 'bg-foreground text-background border-foreground hover:bg-accent hover:border-accent'
                  }`}
                >
                  {cta}
                </a>
              </div>
              );
            })}
          </div>

          {/* Group access pricing */}
          <div className="max-w-4xl mx-auto mt-20 text-foreground p-4 text-center">
            <p className="text-sm font-medium leading-relaxed mb-4 text-foreground/75">
              Group access pricing:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="border-2 border-foreground p-7 shadow-[6px_6px_0_0_#17193b]">
                <h3 className="text-xl font-black uppercase tracking-widest mb-2">Shop Staff</h3>
                <p className="text-3xl font-serif font-black text-accent">−10% <span className="text-sm font-sans uppercase tracking-widest">each</span></p>
                <p className="text-xs font-bold text-foreground/50 uppercase tracking-widest mt-2">2–9 members</p>
              </div>
              <div className="border-2 border-foreground p-7 shadow-[6px_6px_0_0_#17193b]">
                <h3 className="text-xl font-black uppercase tracking-widest mb-2">Franchise</h3>
                <p className="text-3xl font-serif font-black text-accent">−15% <span className="text-sm font-sans uppercase tracking-widest">each</span></p>
                <p className="text-xs font-bold text-foreground/50 uppercase tracking-widest mt-2">10+ members</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      <Footer />
    </main>
  );
}
