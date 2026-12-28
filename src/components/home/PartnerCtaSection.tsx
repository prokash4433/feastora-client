"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, ChefHat } from "lucide-react";

export function PartnerCtaSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#6b0505] via-[#2c0202] to-black py-20 text-white md:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-red-600/25 blur-3xl"
      />

      <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="rounded-3xl border border-white/15 bg-black/40 p-8 shadow-2xl backdrop-blur-md sm:p-14"
        >
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-red-600 text-white shadow-[0_10px_25px_-6px_rgba(220,38,38,0.85)]">
            <ChefHat className="h-7 w-7" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-400">
            Grow Your Catering Business
          </p>
          <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Partner with Feastora Today
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-neutral-300 sm:text-base">
            Showcase your signature packages to high-intent event hosts, manage bookings
            effortlessly, and receive secure online payments.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_30px_-8px_rgba(220,38,38,0.8)] transition hover:scale-[1.02] hover:bg-red-700"
            >
              Join as a Catering Partner
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/packages"
              className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-red-400 hover:bg-white/10"
            >
              Explore Packages
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
