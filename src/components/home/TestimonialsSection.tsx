"use client";

import { useEffect, useState, type PointerEvent } from "react";
import {
  motion,
  MotionConfig,
  useMotionTemplate,
  useMotionValue,
  type Variants,
} from "motion/react";
import { MessageSquareQuote, Quote, Star } from "lucide-react";
import { api } from "@/lib/api-client";

interface ReviewItem {
  id: string;
  customerName?: string;
  rating: number;
  comment: string;
  packageName?: string;
  createdAt?: string;
}

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.6 } },
};

const flip: Variants = {
  hidden: { opacity: 0, y: 70, rotateX: -35, scale: 0.9 },
  show: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 90, damping: 14, staggerChildren: 0.1 },
  },
};

const star: Variants = {
  hidden: { opacity: 0, scale: 0, rotate: -180 },
  show: { opacity: 1, scale: 1, rotate: 0, transition: { type: "spring" } },
};

function ReviewCard({ review }: { review: ReviewItem }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spotlight = useMotionTemplate`radial-gradient(300px circle at ${x}px ${y}px, rgba(220,38,38,0.22), transparent 70%)`;
  const name = review.customerName || "Verified Host";
  const rating = Math.min(5, Math.max(1, Math.round(review.rating || 5)));

  function handleMove(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
  }

  return (
    <motion.div variants={flip} style={{ transformPerspective: 900 }}>
      <motion.div
        onPointerMove={handleMove}
        whileHover={{ y: -10, scale: 1.02 }}
        className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#130101] to-black p-7 shadow-2xl transition-colors hover:border-red-600/60"
      >
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100"
        />
        <Quote
          aria-hidden="true"
          className="absolute -right-2 -top-2 size-24 text-red-600/10 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110"
        />

        <div className="relative">
          <div role="img" aria-label={`${rating} out of 5 stars`} className="mb-4 flex gap-1 text-amber-400">
            {Array.from({ length: rating }, (_, i) => (
              <motion.span key={i} variants={star}>
                <Star className="size-4 fill-current" />
              </motion.span>
            ))}
          </div>
          <p className="text-sm leading-relaxed text-neutral-200">&ldquo;{review.comment}&rdquo;</p>
        </div>

        <div className="relative mt-6 flex items-center gap-3 border-t border-white/10 pt-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-[#4a0000] font-bold">
            {name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold">{name}</p>
            {review.packageName && <p className="text-xs text-neutral-400">{review.packageName}</p>}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function TestimonialsSection() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    api
      .get<{ items?: ReviewItem[] } | ReviewItem[]>("/reviews?limit=3", {
        signal: controller.signal,
      })
      .then((res) => {
        const list = Array.isArray(res) ? res : (res?.items ?? []);
        setReviews(list.slice(0, 3));
      })
      .catch(() => {
        if (!controller.signal.aborted) setReviews([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden bg-gradient-to-b from-black via-[#0d0000] to-black py-20 text-white md:py-28">
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="pointer-events-none absolute -top-40 left-1/2 -ml-[300px] h-80 w-[600px] rounded-full bg-red-900/40 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className="mx-auto mb-14 max-w-2xl text-center"
          >
            <motion.p variants={rise} className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-400">
              Client Stories
            </motion.p>
            <motion.h2 variants={rise} className="mt-3 font-heading text-3xl font-bold sm:text-5xl">
              Trusted by Event Hosts
            </motion.h2>
            <motion.p variants={rise} className="mt-3 text-sm text-neutral-400 sm:text-base">
              Verified feedback from customers who celebrated their milestones with Feastora.
            </motion.p>
          </motion.div>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.3, 0.8, 0.3] }}
                  transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2 }}
                  className="h-56 rounded-3xl border border-white/10 bg-[#130101]"
                />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-[#0d0000] p-10 text-center"
            >
              <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity }}>
                <MessageSquareQuote className="mx-auto size-10 text-red-400" />
              </motion.div>
              <p className="mt-3 font-heading font-semibold">No Customer Reviews Yet</p>
              <p className="mt-1 text-xs text-neutral-400">
                Verified reviews from completed events will appear here automatically.
              </p>
            </motion.div>
          ) : (
            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              className="grid gap-6 md:grid-cols-3"
            >
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </motion.div>
          )}
        </div>
      </section>
    </MotionConfig>
  );
}