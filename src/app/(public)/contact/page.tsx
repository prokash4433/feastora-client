"use client";

import { useState, type FormEvent, type PointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useMotionTemplate,
  useMotionValue,
  type Variants,
} from "motion/react";
import { CheckCircle2, ChevronDown, Clock, Loader2, Mail, MapPin, Phone, Send } from "lucide-react";

const FAQS = [
  { q: "How do I book a catering package?", a: "Browse our packages, select your preferred menu, enter your event date and guest count, and submit a booking request directly from the package page." },
  { q: "Can I customize menu items for dietary requirements?", a: "Yes. You can include dietary notes and special instructions when submitting your booking request, and our catering partner will tailor the quotation." },
  { q: "How does Feastora's payment model work?", a: "Feastora follows a Pay After Service Completion model—you complete your secure Stripe payment after your catering service has been delivered." },
];

const INFO = [
  { icon: Mail, text: "feastora@gmail.com", href: "mailto:feastora@gmail.com" },
  { icon: Phone, text: "+8801572910506", href: "tel:+8801572910506" },
  { icon: MapPin, text: "Dhanmondi, Dhaka 1212, Bangladesh" },
  { icon: Clock, text: "24/7" },
];

const FIELDS = [
  { name: "name", label: "Full Name *", type: "text", required: true },
  { name: "email", label: "Email *", type: "email", required: true },
  { name: "phone", label: "Phone Number", type: "tel", required: false },
  { name: "subject", label: "Subject", type: "text", required: false },
] as const;

const EMPTY = { name: "", email: "", phone: "", subject: "", message: "" };

const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
const rise: Variants = {
  hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6 } },
};

const CARD = "rounded-3xl border border-white/10 bg-gradient-to-b from-[#110101] to-black p-6 sm:p-8";
const INPUT =
  "peer w-full rounded-xl border border-white/10 bg-black/60 px-4 pb-2 pt-6 text-sm text-white outline-none transition focus:border-red-500 focus:shadow-[0_0_25px_-8px_rgba(239,68,68,0.8)]";
const LABEL =
  "pointer-events-none absolute left-4 top-2 text-[11px] text-red-400 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:text-neutral-500 peer-focus:top-2 peer-focus:text-[11px] peer-focus:text-red-400";

export default function ContactPage() {
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spotlight = useMotionTemplate`radial-gradient(350px circle at ${x}px ${y}px, rgba(220,38,38,0.18), transparent 70%)`;

  function handleMove(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
  }

  function update(key: keyof typeof EMPTY, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSubmitted(false);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in all required fields.");
      return;
    }
    setSubmitting(true);
    // TODO: ekhane real API call boshan
    await new Promise((r) => setTimeout(r, 600));
    setSubmitting(false);
    setSubmitted(true);
    setForm(EMPTY);
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="flex-1 bg-black text-white">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#2b0000] via-[#0d0000] to-black py-20 text-center md:py-28">
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.35, 1], opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 7, repeat: Infinity }}
            className="pointer-events-none absolute -top-40 left-1/2 -ml-[300px] h-80 w-[600px] rounded-full bg-red-700/40 blur-3xl"
          />
          <motion.div variants={stagger} initial="hidden" animate="show" className="relative mx-auto max-w-3xl px-4">
            <motion.p variants={rise} className="text-xs font-semibold uppercase tracking-[0.25em] text-red-400">
              Get In Touch
            </motion.p>
            <h1 className="mt-3 font-heading text-4xl font-bold sm:text-6xl">
              {"Contact Feastora Concierge".split(" ").map((w) => (
                <motion.span key={w} variants={rise} className="mr-[0.25em] inline-block">{w}</motion.span>
              ))}
            </h1>
            <motion.p variants={rise} className="mt-4 text-sm text-neutral-300 sm:text-base">
              Have questions about packages, custom menus, or partner onboarding? Our team
              is here to help you plan an unforgettable event.
            </motion.p>
          </motion.div>
        </section>

        <section className="bg-[#050000] py-16 md:py-24">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-12">
            {/* Info + FAQ */}
            <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true }} className="space-y-6 lg:col-span-5">
              <motion.div variants={rise} className={CARD}>
                <h2 className="font-heading text-xl font-bold">Contact Information</h2>
                <p className="mt-1 text-xs text-neutral-400">
                  Reach out for booking assistance, custom quotations, or partner support.
                </p>
                <div className="mt-6 space-y-3 text-sm text-neutral-300">
                  {INFO.map(({ icon: Icon, text, href }) => (
                    <motion.a key={text} href={href} whileHover={{ x: 8 }} className="group flex items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-600/15 text-red-500 transition group-hover:bg-red-600 group-hover:text-white">
                        <Icon className="size-5" />
                      </span>
                      {text}
                    </motion.a>
                  ))}
                </div>
              </motion.div>

              <motion.div variants={rise} className={CARD}>
                <h3 className="font-heading text-lg font-bold">Frequently Asked Questions</h3>
                {FAQS.map((item, i) => (
                  <div key={item.q} className="border-b border-white/10 last:border-0">
                    <button
                      type="button"
                      aria-expanded={openFaq === i}
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="flex w-full items-center justify-between gap-3 py-4 text-left text-sm font-semibold hover:text-red-400"
                    >
                      {item.q}
                      <motion.span animate={{ rotate: openFaq === i ? 180 : 0 }}>
                        <ChevronDown className="size-4" />
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {openFaq === i && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <p className="pb-4 text-xs leading-relaxed text-neutral-400">{item.a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Form */}
            <motion.div variants={rise} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }} className="lg:col-span-7">
              <div onPointerMove={handleMove} className={`group relative overflow-hidden ${CARD}`}>
                <motion.div aria-hidden="true" style={{ background: spotlight }} className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative">
                  <h2 className="font-heading text-2xl font-bold">Send Us a Message</h2>
                  <p className="mt-1 text-xs text-neutral-400">We typically respond within one business day.</p>

                  <AnimatePresence>
                    {(submitted || error) && (
                      <motion.div
                        role="status"
                        initial={{ opacity: 0, scale: 0.8, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className={`mt-5 flex items-center gap-2 rounded-xl border p-4 text-sm ${error
                            ? "border-red-500/30 bg-red-500/10 text-red-300"
                            : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          }`}
                      >
                        {!error && <CheckCircle2 className="size-5 shrink-0" />}
                        {error ?? "Thank you for reaching out! Our concierge team will get back to you shortly."}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      {FIELDS.map((f) => (
                        <label key={f.name} className="relative block">
                          <input
                            type={f.type}
                            required={f.required}
                            placeholder=" "
                            value={form[f.name]}
                            onChange={(e) => update(f.name, e.target.value)}
                            className={INPUT}
                          />
                          <span className={LABEL}>{f.label}</span>
                        </label>
                      ))}
                    </div>
                    <label className="relative block">
                      <textarea
                        required
                        rows={5}
                        placeholder=" "
                        value={form.message}
                        onChange={(e) => update("message", e.target.value)}
                        className={INPUT}
                      />
                      <span className={LABEL}>Message *</span>
                    </label>

                    <motion.button
                      type="submit"
                      disabled={submitting}
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.95 }}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-700 to-red-600 px-7 py-3.5 text-sm font-semibold shadow-[0_10px_35px_-8px_rgba(220,38,38,0.9)] disabled:opacity-50"
                    >
                      {submitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                      {submitting ? "Sending..." : "Send Message"}
                    </motion.button>
                  </form>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
    </MotionConfig>
  );
}