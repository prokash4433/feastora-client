"use client";

import type { PointerEvent } from "react";
import {
  motion,
  MotionConfig,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "framer-motion";
import {
  CalendarCheck,
  CreditCard,
  DollarSign,
  Layers,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

type Benefit = { title: string; description: string; icon: LucideIcon };

const BENEFITS: Benefit[] = [
  {
    title: "Verified Catering Partners",
    description:
      "Every caterer is vetted for culinary excellence, hygiene standards, and punctual service.",
    icon: ShieldCheck,
  },
  {
    title: "Flexible Catering Packages",
    description:
      "Customize menus, serving styles, and guest counts to match your exact event vision.",
    icon: Layers,
  },
  {
    title: "Transparent Pricing",
    description:
      "Clear per-person rates and itemized quotations with zero hidden fees or surprises.",
    icon: DollarSign,
  },
  {
    title: "Easy Booking Management",
    description:
      "Track requests, approvals, and event timelines from one intuitive dashboard.",
    icon: CalendarCheck,
  },
  {
    title: "Secure Online Payments",
    description:
      "Protected Stripe-powered checkout with our Pay After Service Completion guarantee.",
    icon: CreditCard,
  },
];

const BACKGROUND = [
  "radial-gradient(700px 450px at 10% 0%, rgba(120,0,0,0.28), transparent 70%)",
  "radial-gradient(700px 500px at 95% 45%, rgba(100,0,0,0.25), transparent 70%)",
  "radial-gradient(800px 420px at 35% 110%, rgba(100,0,0,0.2), transparent 70%)",
  "linear-gradient(135deg, #120000 0%, #030000 35%, #0e0000 68%, #000000 100%)",
].join(", ");

const STYLES = `
.wc-ember { animation: wc-rise linear infinite; }
.wc-beam { animation: wc-spin 4s linear infinite; }
@keyframes wc-rise {
  0% { transform: translateY(0); opacity: 0; }
  20% { opacity: .8; }
  100% { transform: translateY(-600px); opacity: 0; }
}
@keyframes wc-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .wc-ember { display: none; }
  .wc-beam { animation: none; }
}
`;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.13 } },
};

const card: Variants = {
  hidden: { opacity: 0, y: 80, rotateX: -40, scale: 0.85 },
  show: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 90, damping: 14 },
  },
};

const word: Variants = {
  hidden: { opacity: 0, y: 40, rotateX: -90 },
  show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.6 } },
};

function BenefitCard({ title, description, icon: Icon }: Benefit) {
  const reduce = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(0, { stiffness: 200, damping: 18 });
  const rotateY = useSpring(0, { stiffness: 200, damping: 18 });
  const spotlight = useMotionTemplate`radial-gradient(250px circle at ${mouseX}px ${mouseY}px, rgba(239,68,68,0.25), transparent 70%)`;

  function handleMove(e: PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseX.set(x);
    mouseY.set(y);
    rotateY.set((x / rect.width - 0.5) * 18);
    rotateX.set((0.5 - y / rect.height) * 18);
  }

  function handleLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <motion.div variants={card} style={{ transformPerspective: 900 }}>
      <motion.div
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        whileHover={{ y: -12, scale: 1.03 }}
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        className="group relative h-full overflow-hidden rounded-3xl bg-white/10 p-px shadow-2xl hover:shadow-red-900/50"
      >
        {/* Border er charpashe ghurnto alo */}
        <div
          aria-hidden="true"
          className="wc-beam absolute left-1/2 top-1/2 -ml-[400px] -mt-[400px] size-[800px] bg-[conic-gradient(transparent_0_75%,#ef4444_90%,transparent)] opacity-0 transition-opacity group-hover:opacity-100"
        />
        <div className="relative flex h-full flex-col items-center rounded-[23px] bg-[#0c0101] px-5 py-9 text-center">
          <motion.div
            aria-hidden="true"
            style={{ background: spotlight }}
            className="pointer-events-none absolute inset-0 rounded-[23px] opacity-0 transition-opacity group-hover:opacity-100"
          />
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="relative mb-7 size-20"
          >
            <span className="absolute inset-0 rounded-full border border-red-500 opacity-0 group-hover:opacity-60 motion-safe:group-hover:animate-ping" />
            <div className="relative flex size-full items-center justify-center rounded-full bg-gradient-to-br from-[#a31212] to-[#3a0000] ring-2 ring-red-500/50 transition-shadow group-hover:shadow-[0_0_40px_rgba(239,68,68,0.7)]">
              <Icon className="size-9 transition-transform duration-700 group-hover:[transform:rotateY(360deg)]" />
            </div>
          </motion.div>
          <h3 className="relative font-heading text-lg font-bold">{title}</h3>
          <p className="relative mt-3 text-sm leading-relaxed text-neutral-400">
            {description}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function WhyChooseSection() {
  return (
    <MotionConfig reducedMotion="user">
      <section
        style={{ backgroundImage: BACKGROUND }}
        className="relative overflow-hidden bg-black py-20 text-white md:py-28"
      >
        <style>{STYLES}</style>

        {/* Niche theke upore otha embers */}
        {Array.from({ length: 24 }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="wc-ember pointer-events-none absolute bottom-0 size-1 rounded-full bg-red-500 opacity-0"
            style={{
              left: `${(i * 41) % 100}%`,
              animationDuration: `${6 + (i % 5)}s`,
              animationDelay: `${(i * 0.6) % 7}s`,
            }}
          />
        ))}

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="mx-auto mb-16 max-w-2xl text-center"
          >
            <motion.p
              variants={word}
              className="text-xs font-semibold uppercase tracking-[0.22em] text-red-400"
            >
              The Feastora Standard
            </motion.p>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              {"Why Choose Feastora?".split(" ").map((w) => (
                <motion.span key={w} variants={word} className="mr-[0.25em] inline-block">
                  {w}
                </motion.span>
              ))}
            </h2>
            <motion.p variants={word} className="mt-3 text-sm text-neutral-400 sm:text-base">
              Designed for discerning hosts who expect effortless planning and unforgettable dining.
            </motion.p>
          </motion.div>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5"
          >
            {BENEFITS.map((benefit) => (
              <BenefitCard key={benefit.title} {...benefit} />
            ))}
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}