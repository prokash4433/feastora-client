"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight, ChefHat, Mail, MapPin, Phone } from "lucide-react";

const LINK_GROUPS = [
  {
    title: "Quick Links",
    span: "lg:col-span-2",
    links: [
      { label: "Home", href: "/" },
      { label: "All Packages", href: "/packages" },
      { label: "Popular Categories", href: "/#categories" },
      { label: "About Us", href: "/about" },
      { label: "Contact Us", href: "/contact" },
    ],
  },
  {
    title: "Our Services",
    span: "lg:col-span-3",
    links: [
      { label: "Wedding Catering", href: "/packages?category=wedding" },
      { label: "Corporate Catering", href: "/packages?category=corporate" },
      { label: "Birthday Catering", href: "/packages?category=birthday" },
      { label: "Outdoor Event Catering", href: "/packages?category=outdoor-party" },
      { label: "Family Gathering Catering", href: "/packages?category=engagement" },
    ],
  },
];

const CONTACTS = [
  { icon: Mail, text: "concierge@feastora.com" },
  { icon: Phone, text: "+880 1700-000000" },
  { icon: MapPin, text: "Gulshan Avenue, Dhaka 1212, Bangladesh" },
];

const SOCIALS = [
  {
    label: "Facebook",
    href: "https://facebook.com",
    path: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z",
  },
  {
    label: "Instagram",
    href: "https://instagram.com",
    path: "M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z M17.5 6.5h.01 M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5z",
  },
  {
    label: "LinkedIn",
    href: "https://linkedin.com",
    path: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z M2 9h4v12H2z M4 4a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  },
  {
    label: "YouTube",
    href: "https://youtube.com",
    path: "M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z M9.75 15.02V8.48l5.75 3.27-5.75 3.27z",
  },
];

const BACKGROUND = [
  "radial-gradient(700px 400px at 0% 0%, rgba(140,0,0,0.35), transparent 70%)",
  "radial-gradient(700px 420px at 100% 100%, rgba(119,0,0,0.3), transparent 70%)",
  "linear-gradient(160deg, #140000 0%, #050000 40%, #000000 70%, #100000 100%)",
].join(", ");

const HEADING = "font-heading text-sm font-semibold uppercase tracking-[0.18em] text-white";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer style={{ backgroundImage: BACKGROUND }} className="relative bg-black text-neutral-400">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-600 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
        {/* Newsletter */}
        <div className="mb-14 flex flex-col gap-6 rounded-3xl border border-red-900/40 bg-gradient-to-r from-[#2a0303]/80 via-[#0d0000]/80 to-black/80 p-7 shadow-[0_25px_60px_-30px_rgba(150,0,0,0.6)] lg:flex-row lg:items-center lg:justify-between lg:p-10">
          <div>
            <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
              Stay updated with Feastora
            </h2>
            <p className="mt-2 text-sm">New packages, seasonal menus and offers in your inbox.</p>
          </div>

          <div className="w-full lg:max-w-md">
            <form
              onSubmit={handleSubscribe}
              className="flex gap-2 rounded-full border border-white/10 bg-black/60 p-1.5 focus-within:border-red-600/60"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                aria-label="Email address"
                className="min-w-0 flex-1 bg-transparent px-4 text-sm text-white placeholder:text-neutral-500 focus:outline-none"
              />
              <button
                type="submit"
                className="group flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#b30f0f] to-[#770000] px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-125"
              >
                Subscribe
                <ArrowRight className="size-4 transition group-hover:translate-x-1" />
              </button>
            </form>
            {subscribed && (
              <p role="status" className="mt-2 px-4 text-xs text-red-300">
                Thank you for subscribing!
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="space-y-5 lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-red-600">
              <ChefHat className="size-9" />
              <span className="font-heading text-3xl font-bold tracking-tight">Feastora</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed">
              Luxury catering service management connecting discerning hosts with verified
              culinary partners for weddings, corporate galas, and private celebrations.
            </p>
            <div className="flex gap-3">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] transition hover:-translate-y-1 hover:border-red-600 hover:bg-[#770000] hover:text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-4"
                    aria-hidden="true"
                  >
                    <path d={s.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {LINK_GROUPS.map((group) => (
            <div key={group.title} className={group.span}>
              <h3 className={HEADING}>{group.title}</h3>
              <span
                aria-hidden="true"
                className="mt-2 block h-0.5 w-8 rounded-full bg-gradient-to-r from-red-600 to-transparent"
              />
              <ul className="mt-4 space-y-1 text-sm">
                {group.links.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="group relative -ml-3 flex w-fit items-center rounded-full bg-gradient-to-r from-transparent to-transparent px-3 py-1.5 transition-all duration-300 hover:from-red-900/50 hover:text-white focus-visible:text-white"
                    >
                      <span
                        aria-hidden="true"
                        className="h-0.5 w-0 rounded-full bg-red-500 transition-all duration-300 group-hover:mr-2 group-hover:w-4"
                      />
                      <span className="relative">
                        {item.label}
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-red-500 to-transparent transition-transform duration-300 group-hover:scale-x-100"
                        />
                      </span>
                      <ArrowRight
                        aria-hidden="true"
                        className="ml-1 size-3.5 -translate-x-2 text-red-500 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className={HEADING}>Contact Us</h3>
            <ul className="mt-5 space-y-4 text-sm">
              {CONTACTS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-red-950/50 text-red-600">
                    <Icon className="size-4" />
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-neutral-500">
          <p>&copy; 2026 Feastora. All Rights Reserved.</p>
          <div className="flex gap-5">
            <Link href="/about" className="transition hover:text-red-500">
              Privacy Policy
            </Link>
            <Link href="/contact" className="transition hover:text-red-500">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}