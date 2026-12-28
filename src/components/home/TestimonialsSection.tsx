"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { MessageSquareQuote, Star } from "lucide-react";
import { api } from "@/lib/api-client";

interface ReviewItem {
  id: string;
  customerName?: string;
  rating: number;
  comment: string;
  packageName?: string;
  createdAt?: string;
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
        setReviews([]);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  return (
    <section className="bg-neutral-950 py-20 text-white md:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="mx-auto mb-12 max-w-2xl text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-400">
            Client Stories
          </p>
          <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Trusted by Event Hosts
          </h2>
          <p className="mt-3 text-sm text-neutral-400 sm:text-base">
            Verified feedback from customers who celebrated their milestones with Feastora.
          </p>
        </motion.div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-2xl border border-white/10 bg-neutral-900/60"
              />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-neutral-900/50 p-10 text-center">
            <MessageSquareQuote className="mx-auto h-8 w-8 text-red-400" />
            <p className="mt-3 font-heading text-base font-semibold text-white">
              No Customer Reviews Yet
            </p>
            <p className="mt-1 text-xs text-neutral-400">
              Verified reviews from completed events will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {reviews.map((r, idx) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-neutral-900/80 p-6 shadow-xl"
              >
                <div>
                  <div className="mb-3 flex items-center gap-1 text-amber-400">
                    {Array.from({ length: Math.min(5, Math.max(1, r.rating || 5)) }).map(
                      (_, s) => (
                        <Star key={s} className="h-4 w-4 fill-current" />
                      ),
                    )}
                  </div>
                  <p className="text-sm leading-relaxed text-neutral-200">
                    &ldquo;{r.comment}&rdquo;
                  </p>
                </div>
                <div className="mt-5 border-t border-white/10 pt-3">
                  <p className="text-sm font-semibold text-white">
                    {r.customerName || "Verified Host"}
                  </p>
                  {r.packageName && (
                    <p className="text-xs text-neutral-400">{r.packageName}</p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
