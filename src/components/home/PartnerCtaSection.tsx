"use client";

import { useRef, type PointerEvent } from "react";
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
  type Variants,
} from "motion/react";
import { ArrowRight, ChefHat, CakeSlice, Soup, UtensilsCrossed, Wine } from "lucide-react";

const BACKGROUND = [
  "radial-gradient(900px 500px at 50% 0%, rgba(110,0,0,0.3), transparent 70%)",
  "linear-gradient(160deg, #1c0000 0%, #070000 40%, #000000 100%)",
].join(", ");

const GRID =
  "linear-gradient(rgba(239,68,68,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(239,68,68,0.09) 1px, transparent 1px)";

const FLOATING = [
  { icon: UtensilsCrossed, position: "left-[6%] top-[14%]", duration: 6 },
  { icon: Wine, position: "right-[8%] top-[20%]", duration: 7 },
  { icon: CakeSlice, position: "left-[10%] bottom-[14%]", duration: 8 },
  { icon: Soup, position: "right-[6%] bottom-[12%]", duration: 6.5 },
];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 30, filter: "blur(10px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6 } },
};

const word: Variants = {
  hidden: { y: "110%", rotate: 8 },
  show: { y: 0, rotate: 0, transition: { type: "spring", stiffness: 110, damping: 14 } },
};

export function PartnerCtaSection() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.82, 1]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useSpring(0, { stiffness: 150, damping: 18 });
  const rotateY = useSpring(0, { stiffness: 150, damping: 18 });
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${mouseX}px ${mouseY}px, rgba(220,38,38,0.22), transparent 70%)`;

  function handleMove(e: PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseX.set(x);
    mouseY.set(y);
    rotateY.set((x / rect.width - 0.5) * 7);
    rotateX.set((0.5 - y / rect.height) * 7);
  }

  function handleLeave() {
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={ref}
        style={{ backgroundImage: BACKGROUND }}
        className="relative overflow-hidden bg-black py-24 text-white md:py-32"
      >
        {/* Grid pattern */}
        <div
          aria-hidden="true"
          style={{ backgroundImage: GRID, backgroundSize: "48px 48px" }}
          className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
        />

        {/* Nicher red glow */}
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.35, 0.8, 0.35], scale: [1, 1.2, 1] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -bottom-48 left-1/2 -ml-[300px] h-80 w-[600px] rounded-full bg-red-800/40 blur-3xl"
        />

        {/* Particles */}
        {!reduce &&
          Array.from({ length: 18 }, (_, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              style={{ left: `${(i * 37) % 100}%` }}
              animate={{ y: [0, -500], opacity: [0, 0.8, 0] }}
              transition={{
                duration: 6 + (i % 5),
                delay: (i % 9) * 0.7,
                repeat: Infinity,
                ease: "linear",
              }}
              className="pointer-events-none absolute bottom-0 size-1 rounded-full bg-red-500 opacity-0"
            />
          ))}

        {FLOATING.map(({ icon: Icon, position, duration }) => (
          <motion.div
            key={position}
            aria-hidden="true"
            animate={{ y: [0, -24, 0], rotate: [-10, 10, -10] }}
            transition={{ duration, repeat: Infinity, ease: "easeInOut" }}
            className={`pointer-events-none absolute hidden text-red-500/25 lg:block ${position}`}
          >
            <Icon className="size-14" />
          </motion.div>
        ))}

        <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
          <motion.div style={{ scale: reduce ? 1 : scale }}>
            <motion.div
              onPointerMove={handleMove}
              onPointerLeave={handleLeave}
              style={{ rotateX, rotateY, transformPerspective: 1100 }}
              className="group relative overflow-hidden rounded-3xl bg-red-950/50 p-px shadow-[0_40px_100px_-30px_rgba(153,27,27,0.65)]"
            >
              <motion.div
                aria-hidden="true"
                animate={{ rotate: 360 }}
                transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                className="absolute left-1/2 top-1/2 -ml-[700px] -mt-[700px] size-[1400px] bg-[conic-gradient(transparent_0_30%,#dc2626_45%,transparent_50%_80%,#f87171_95%,transparent)]"
              />

              <motion.div
                variants={container}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.3 }}
                className="relative rounded-[23px] bg-gradient-to-b from-[#110000] to-[#030000] px-6 py-10 text-center sm:p-14"
              >
                <motion.div
                  aria-hidden="true"
                  style={{ background: spotlight }}
                  className="pointer-events-none absolute inset-0 rounded-[23px] opacity-0 transition-opacity group-hover:opacity-100"
                />

                <div className="relative">
                  <motion.div variants={item} className="relative mx-auto mb-6 size-16">
                    <motion.span
                      aria-hidden="true"
                      animate={{ scale: [1, 1.8], opacity: [0.7, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute inset-0 rounded-2xl border-2 border-red-600"
                    />
                    <div className="relative flex size-full items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-[#5c0000] shadow-[0_10px_35px_-6px_rgba(220,38,38,0.8)]">
                      <ChefHat className="size-8" />
                    </div>
                  </motion.div>

                  <motion.p
                    variants={item}
                    className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-400"
                  >
                    Grow Your Catering Business
                  </motion.p>

                  <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight sm:text-5xl">
                    {"Partner with Feastora Today".split(" ").map((w) => (
                      <span key={w} className="mr-[0.25em] inline-block overflow-hidden pb-1 align-bottom">
                        <motion.span variants={word} className="inline-block">
                          {w}
                        </motion.span>
                      </span>
                    ))}
                  </h2>

                  <motion.p
                    variants={item}
                    className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base"
                  >
                    Showcase your signature packages to high-intent event hosts, manage
                    bookings effortlessly, and receive secure online payments.
                  </motion.p>

                  <motion.div
                    variants={item}
                    className="mt-9 flex flex-wrap items-center justify-center gap-4"
                  >
                    <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}>
                      <Link
                        href="/register"
                        className="group/btn relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-red-700 to-red-600 px-7 py-3.5 text-sm font-semibold shadow-[0_10px_30px_-8px_rgba(220,38,38,0.9)]"
                      >
                        <motion.span
                          aria-hidden="true"
                          animate={{ x: ["-150%", "450%"] }}
                          transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1.5 }}
                          className="absolute inset-y-0 left-0 w-1/4 -skew-x-12 bg-white/25 blur-sm"
                        />
                        <span className="relative">Join as a Catering Partner</span>
                        <ArrowRight className="relative size-4 transition-transform group-hover/btn:translate-x-1.5" />
                      </Link>
                    </motion.div>

                    <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.95 }}>
                      <Link
                        href="/packages"
                        className="inline-flex rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold transition-colors hover:border-red-500 hover:bg-red-950/40"
                      >
                        Explore Packages
                      </Link>
                    </motion.div>
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}