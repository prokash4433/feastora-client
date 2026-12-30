"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  MotionConfig,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type Variants,
} from "motion/react";
import {
  ArrowRight,
  Award,
  ChefHat,
  Compass,
  Eye,
  Heart,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";

const VALUES = [
  { title: "Culinary Quality", icon: Award, description: "Locally sourced, seasonal ingredients prepared fresh for every single event." },
  { title: "Creative Menus", icon: Sparkles, description: "Bespoke multi-course menus tailored to your cultural traditions and dietary needs." },
  { title: "Guest Satisfaction", icon: Heart, description: "Attentive, punctual hospitality designed to make every host feel effortless." },
  { title: "Service Excellence", icon: ChefHat, description: "Verified catering partners held to the highest standards of presentation." },
];

const PURPOSE = [
  { title: "Our Mission", icon: Compass, description: "To empower hosts and catering partners with a transparent, luxury-grade platform that simplifies menu discovery, event coordination, and secure post-service payments." },
  { title: "Our Vision", icon: Eye, description: "To become the most trusted destination for bespoke event catering—where every gathering, from intimate family dinners to grand weddings, is served with distinction." },
];

const SERVICES = [
  "Wedding Catering",
  "Corporate Catering",
  "Birthday Party Catering",
  "Outdoor Event Catering",
  "Family Gathering Catering",
];

const STORY =
  "Planning a memorable event should be as joyful as the celebration itself. Feastora was created to bridge the gap between event hosts and trusted culinary teams—offering transparent per-person pricing, curated menus, and a seamless booking workflow from inquiry to final service.";

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.14, delayChildren: 0.1 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 50, filter: "blur(10px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8 } },
};

const flip: Variants = {
  hidden: { opacity: 0, y: 70, rotateX: -100 },
  show: { opacity: 1, y: 0, rotateX: 0, transition: { type: "spring", stiffness: 90, damping: 12 } },
};

const EYEBROW = "text-xs font-semibold uppercase tracking-[0.25em] text-red-400";

function Magnetic({ href, children, className }: { href: string; children: ReactNode; className: string }) {
  const x = useSpring(0, { stiffness: 200, damping: 12 });
  const y = useSpring(0, { stiffness: 200, damping: 12 });
  const reduce = useReducedMotion();

  function move(e: PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.25);
    y.set((e.clientY - r.top - r.height / 2) * 0.4);
  }

  return (
    <div onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}>
      <motion.div style={{ x, y }} whileTap={{ scale: 0.94 }}>
        <Link href={href} className={`inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold transition-colors ${className}`}>
          {children}
        </Link>
      </motion.div>
    </div>
  );
}

function TiltCard({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(0, { stiffness: 180, damping: 15 });
  const rotateY = useSpring(0, { stiffness: 180, damping: 15 });
  const glow = useMotionTemplate`radial-gradient(320px circle at ${x}px ${y}px, rgba(220,38,38,0.25), transparent 70%)`;

  function move(e: PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
    rotateY.set(((e.clientX - r.left) / r.width - 0.5) * 14);
    rotateX.set((0.5 - (e.clientY - r.top) / r.height) * 14);
  }

  return (
    <motion.div variants={flip} style={{ transformPerspective: 900 }}>
      <motion.div
        onPointerMove={move}
        onPointerLeave={() => { rotateX.set(0); rotateY.set(0); }}
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        className="group relative h-full overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#130101] to-black p-8 hover:border-red-600/60"
      >
        <motion.div aria-hidden="true" style={{ background: glow }} className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100" />
        <div className="relative">{children}</div>
      </motion.div>
    </motion.div>
  );
}

function ScrollWord({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}

function StackCard({ value, index, progress }: { value: (typeof VALUES)[number]; index: number; progress: MotionValue<number> }) {
  const scale = useTransform(progress, [index / VALUES.length, 1], [1, 1 - (VALUES.length - 1 - index) * 0.05]);
  const Icon = value.icon;
  return (
    <div className="sticky mb-10" style={{ top: `${120 + index * 24}px` }}>
      <motion.div
        style={{ scale }}
        className="flex min-h-56 origin-top flex-col items-center justify-center rounded-3xl border border-red-900/50 bg-gradient-to-br from-[#1f0303] to-[#050000] p-8 text-center shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.9)]"
      >
        <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-red-600">
          <Icon className="size-7" />
        </div>
        <h3 className="font-heading text-2xl font-bold">{value.title}</h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-400">{value.description}</p>
      </motion.div>
    </div>
  );
}

export default function AboutPage() {
  const heroRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLParagraphElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress: page } = useScroll();
  const { scrollYProgress: hero } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const { scrollYProgress: story } = useScroll({ target: storyRef, offset: ["start 0.9", "end 0.5"] });
  const { scrollYProgress: stack } = useScroll({ target: stackRef, offset: ["start start", "end end"] });

  const smooth = useSpring(page, { stiffness: 120, damping: 25 });
  const imageY = useTransform(hero, [0, 1], ["0%", "30%"]);
  const textY = useTransform(hero, [0, 1], [0, -120]);
  const textOpacity = useTransform(hero, [0, 0.75], [1, 0]);
  const words = STORY.split(" ");

  return (
    <MotionConfig reducedMotion="user">
      <main className="flex-1 bg-black text-white">
        <motion.div aria-hidden="true" style={{ scaleX: smooth }} className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-red-600" />

        {/* Hero */}
        <section ref={heroRef} className="relative flex min-h-screen items-center justify-center overflow-hidden py-24">
          <motion.div style={{ y: reduce ? 0 : imageY }} className="absolute inset-0">
            <motion.div
              initial={{ scale: 1.4 }}
              animate={{ scale: [1.4, 1.05, 1.15] }}
              transition={{ duration: 14, times: [0, 0.25, 1] }}
              className="absolute inset-0"
            >
              <Image src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1600&q=80" alt="Feastora luxury catering" fill priority className="object-cover opacity-30" />
            </motion.div>
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-[#1a0000]/70 to-black" />

          <motion.div style={{ y: reduce ? 0 : textY, opacity: textOpacity }} className="relative mx-auto max-w-5xl px-4 text-center sm:px-6">
            <motion.div variants={stagger} initial="hidden" animate="show">
              <motion.p variants={rise} className={EYEBROW}>About Feastora</motion.p>
              <h1 className="mt-4 font-heading text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
                {"Crafting Unforgettable Culinary Experiences".split(" ").map((w) => (
                  <motion.span key={w} variants={flip} style={{ transformPerspective: 700 }} className="mr-[0.25em] inline-block">
                    {w}
                  </motion.span>
                ))}
              </h1>
              <motion.p variants={rise} className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-neutral-300 sm:text-base">
                Feastora connects discerning hosts with premier catering partners for weddings,
                corporate galas, and private celebrations—bringing together exceptional cuisine
                and effortless planning.
              </motion.p>
              <motion.div variants={rise} className="mt-9 flex justify-center">
                <Magnetic href="/packages" className="bg-red-600 shadow-[0_10px_40px_-8px_rgba(220,38,38,0.9)] hover:bg-red-700">
                  Explore Catering Packages <ArrowRight className="size-4" />
                </Magnetic>
              </motion.div>
            </motion.div>
          </motion.div>
        </section>

        {/* Story */}
        <section className="bg-[#050000] py-24 md:py-36">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} className="relative h-80 sm:h-[30rem]">
              <motion.div
                variants={{
                  hidden: { clipPath: "circle(0% at 50% 50%)", rotate: -6 },
                  show: { clipPath: "circle(100% at 50% 50%)", rotate: 0, transition: { duration: 1.4, ease: "easeInOut" } },
                }}
                className="group relative h-full overflow-hidden rounded-3xl border border-red-900/40"
              >
                <Image src="https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=80" alt="Our catering story" fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
              </motion.div>
            </motion.div>
            <div className="space-y-5">
              <p className={EYEBROW}>Our Story</p>
              <h2 className="font-heading text-3xl font-bold sm:text-5xl">Born From a Passion for Hospitality</h2>
              <p ref={storyRef} className="text-lg leading-relaxed text-neutral-200">
                {words.map((w, i) => (
                  <ScrollWord key={i} word={w} progress={story} range={[i / words.length, (i + 1) / words.length]} />
                ))}
              </p>
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="py-24">
          <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }} className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2">
            {PURPOSE.map(({ title, description, icon: Icon }) => (
              <TiltCard key={title}>
                <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-[#4a0000] transition-transform duration-500 group-hover:rotate-[360deg]">
                  <Icon className="size-7" />
                </div>
                <h3 className="font-heading text-2xl font-bold">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-400">{description}</p>
              </TiltCard>
            ))}
          </motion.div>
        </section>

        {/* Values: stacking cards */}
        <section className="bg-[#050000] py-24">
          <motion.div variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} className="mb-14 px-4 text-center">
            <p className={EYEBROW}>What Defines Us</p>
            <h2 className="mt-3 font-heading text-3xl font-bold sm:text-5xl">Our Core Values</h2>
          </motion.div>
          <div ref={stackRef} className="mx-auto max-w-3xl px-4">
            {VALUES.map((v, i) => (
              <StackCard key={v.title} value={v} index={i} progress={stack} />
            ))}
          </div>
        </section>

        {/* Services & CTA */}
        <section className="overflow-hidden bg-gradient-to-b from-black to-[#1c0000] py-24 text-center">
          <motion.h2 variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }} className="px-4 font-heading text-3xl font-bold sm:text-5xl">
            Our Catering Services
          </motion.h2>

          <div className="mt-10 [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)] motion-reduce:[mask-image:none]">
            <motion.div
              animate={{ x: ["0%", "-50%"] }}
              transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              className="flex w-max py-2 motion-reduce:w-full"
            >
              {[0, 1].map((copy) => (
                <div
                  key={copy}
                  aria-hidden={copy === 1}
                  className={`flex shrink-0 gap-4 pr-4 motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center ${copy === 1 ? "motion-reduce:hidden" : ""}`}
                >
                  {SERVICES.map((s) => (
                    <span key={s} className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm text-neutral-200 transition hover:border-red-500 hover:bg-red-950/60">
                      <UtensilsCrossed className="size-4 text-red-400" />
                      {s}
                    </span>
                  ))}
                </div>
              ))}
            </motion.div>
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-4 px-4">
            <Magnetic href="/packages" className="bg-red-600 hover:bg-red-700">
              Explore Packages <ArrowRight className="size-4" />
            </Magnetic>
            <Magnetic href="/contact" className="border border-white/20 hover:border-red-500">
              Contact Concierge
            </Magnetic>
          </div>
        </section>
      </main>
    </MotionConfig>
  );
}