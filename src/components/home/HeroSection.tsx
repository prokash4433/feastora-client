"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, CalendarCheck, Check, ShieldCheck, UtensilsCrossed } from "lucide-react";

const HERO_IMAGES = {
  buffet:
    "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1000&q=85",
  weddings:
    "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=85",
  dishes:
    "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85",
};

const FEATURE_CARDS = [
  {
    title: "Premium Catering",
    description: "Curated multi-course menus crafted by master chefs for unforgettable dining.",
    icon: UtensilsCrossed,
  },
  {
    title: "Seamless Event Planning",
    description: "Compare packages, customize guest counts, and track bookings in one place.",
    icon: CalendarCheck,
  },
  {
    title: "Trusted Catering Partners",
    description: "Verified luxury caterers delivering punctual service and exceptional hospitality.",
    icon: ShieldCheck,
  },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#6b0505] via-[#3b0202] to-black text-white">
      {/* Subtle radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-red-600/20 blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 md:pb-24 md:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="space-y-6 lg:col-span-6"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-red-200/90">
              Catering &amp; Event Services
            </p>

            <h1 className="font-heading text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Make Every Occasion{" "}
              <span className="text-red-300">Unforgettable</span> with Feastora
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-neutral-200/90 sm:text-lg">
              Feastora connects you with premier catering partners for weddings, corporate
              events, and family celebrations. Explore curated packages, compare menus, and
              plan your event effortlessly in one place.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/packages"
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_-8px_rgba(220,38,38,0.8)] transition duration-200 hover:scale-[1.02] hover:bg-red-700"
              >
                Explore Catering Services
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-black/30 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition duration-200 hover:border-red-400 hover:bg-black/50"
              >
                Become a Catering Partner
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-neutral-200">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-red-400" />
                Custom menus
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-red-400" />
                Easy event planning
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-red-400" />
                All event sizes
              </span>
            </div>
          </motion.div>

          {/* Right Column: Asymmetric 3-Image Bento Grid */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
            className="grid grid-cols-2 gap-4 lg:col-span-6"
          >
            {/* Tall Left Image */}
            <div className="group relative h-80 overflow-hidden rounded-2xl border border-white/15 bg-black/40 shadow-2xl sm:h-[420px]">
              <Image
                src={HERO_IMAGES.buffet}
                alt="Luxury buffet catering setup"
                fill
                priority
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <span className="absolute bottom-3.5 left-3.5 rounded-full bg-black/75 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md">
                Buffet catering
              </span>
            </div>

            {/* Right Stacked Images */}
            <div className="grid grid-rows-2 gap-4">
              <div className="group relative h-38 overflow-hidden rounded-2xl border border-white/15 bg-black/40 shadow-2xl sm:h-[202px]">
                <Image
                  src={HERO_IMAGES.weddings}
                  alt="Wedding reception dining"
                  fill
                  priority
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <span className="absolute bottom-3.5 left-3.5 rounded-full bg-black/75 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md">
                  Weddings
                </span>
              </div>

              <div className="group relative h-38 overflow-hidden rounded-2xl border border-white/15 bg-black/40 shadow-2xl sm:h-[202px]">
                <Image
                  src={HERO_IMAGES.dishes}
                  alt="Fresh gourmet catering dishes"
                  fill
                  priority
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <span className="absolute bottom-3.5 left-3.5 rounded-full bg-black/75 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md">
                  Fresh dishes
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bottom 3 White Feature Cards */}
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {FEATURE_CARDS.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: 0.25 + index * 0.12,
                  ease: "easeOut",
                }}
                whileHover={{ y: -4, scale: 1.01 }}
                className="flex items-start gap-4 rounded-2xl bg-white p-5 text-neutral-900 shadow-[0_14px_35px_-12px_rgba(0,0,0,0.45)] transition-shadow duration-300 hover:shadow-[0_20px_45px_-12px_rgba(220,38,38,0.35)]"
              >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-md">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-heading text-base font-bold text-neutral-950">
                    {card.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                    {card.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
