"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, type Variants } from "motion/react";
import { AlertCircle, RefreshCw, UtensilsCrossed } from "lucide-react";
import { listCategories } from "@/services/category.service";
import type { Category } from "@/types/package";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80";

const GRID = "grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5";

const gridVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 60, scale: 0.9, rotateX: 18 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotateX: 0,
    transition: { type: "spring", stiffness: 110, damping: 16 },
  },
  hover: { y: -12, scale: 1.03, transition: { type: "spring", stiffness: 260, damping: 18 } },
};

function NetBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();
  const glowX = useMotionValue(-600);
  const glowY = useMotionValue(-600);
  const x = useSpring(glowX, { stiffness: 80, damping: 20 });
  const y = useSpring(glowY, { stiffness: 80, damping: 20 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.closest("section");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !section || !ctx) return;

    const SPACING = 14; // choto korle jal ghono hobe
    const RADIUS = 280; // mouse koto dur theke tanbe
    let width = 0;
    let height = 0;
    let cols = 0;
    let frame = 0;
    let nodes: { hx: number; hy: number; x: number; y: number; vx: number; vy: number }[] = [];
    const mouse = { x: -9999, y: -9999 };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      if (!reduceMotion) {
        nodes.forEach((n) => {
          let tx = n.hx + Math.sin(time / 900 + n.hy / 60) * 4;
          let ty = n.hy + Math.cos(time / 1100 + n.hx / 70) * 4;
          const distance = Math.hypot(mouse.x - n.hx, mouse.y - n.hy);
          if (distance < RADIUS) {
            const pull = (1 - distance / RADIUS) * 0.9;
            tx += (mouse.x - tx) * pull;
            ty += (mouse.y - ty) * pull;
          }
          n.vx = (n.vx + (tx - n.x) * 0.06) * 0.82;
          n.vy = (n.vy + (ty - n.y) * 0.06) * 0.82;
          n.x += n.vx;
          n.y += n.vy;
        });
      }

      ctx.strokeStyle = "rgba(239,68,68,0.18)";
      ctx.beginPath();
      nodes.forEach((n, i) => {
        const right = i % cols < cols - 1 ? nodes[i + 1] : undefined;
        for (const other of [right, nodes[i + cols]]) {
          if (!other) continue;
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(other.x, other.y);
        }
      });
      ctx.stroke();

      ctx.fillStyle = "rgba(248,113,113,0.7)";
      nodes.forEach((n) => ctx.fillRect(n.x - 0.7, n.y - 0.7, 1.4, 1.4));
    };

    const loop = (time: number) => {
      draw(time);
      frame = requestAnimationFrame(loop);
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = section.clientWidth;
      height = section.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / SPACING) + 1;
      const rows = Math.ceil(height / SPACING) + 1;
      nodes = Array.from({ length: cols * rows }, (_, i) => {
        const hx = (i % cols) * SPACING;
        const hy = Math.floor(i / cols) * SPACING;
        return { hx, hy, x: hx, y: hy, vx: 0, vy: 0 };
      });
      if (reduceMotion) draw(0);
    };

    const move = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      glowX.set(mouse.x - 250);
      glowY.set(mouse.y - 250);
    };

    const leave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
      glowX.set(-600);
      glowY.set(-600);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(section);
    if (!reduceMotion) {
      section.addEventListener("pointermove", move);
      section.addEventListener("pointerleave", leave);
      frame = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", leave);
    };
  }, [reduceMotion, glowX, glowY]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#000_0%,#000_65%,#33040a_82%,#85101a_100%)]" />
      <motion.div
        style={{ x, y }}
        className="absolute left-0 top-0 size-[500px] rounded-full bg-[radial-gradient(circle,rgba(220,38,38,0.3),transparent_65%)]"
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

function pickCategories(items: Category[]) {
  return items
    .filter((c) => c.isActive !== false)
    .filter(
      (cat, index, arr) =>
        arr.findIndex((other) => other.id === cat.id || other.slug === cat.slug) === index,
    )
    .slice(0, 5);
}

export function PopularCategoriesSection() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  const fetchCategories = useCallback(async () => {
    try {
      const items = await listCategories();
      setCategories(pickCategories(items));
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load catering categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    listCategories(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setCategories(pickCategories(items));
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Failed to load catering categories.");
        setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <section className="relative isolate overflow-hidden bg-black py-20 text-white md:py-28">
      <NetBackground />

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="mb-12"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-400">
            Event Specialties
          </p>
          <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Popular Catering Categories
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-neutral-400 sm:text-base">
            Explore curated culinary styles tailored for every milestone and gathering.
          </p>
        </motion.div>

        {loading && (
          <div className={GRID}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-neutral-900/80" />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center rounded-2xl border border-red-500/30 bg-red-500/10 p-10 text-center">
            <AlertCircle className="h-8 w-8 text-red-400" />
            <p className="mt-3 font-heading font-semibold">Unable to Load Categories</p>
            <p className="mt-1 text-sm text-red-200/80">{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError(null);
                void fetchCategories();
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold hover:bg-red-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && categories.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-neutral-900/50 p-10 text-center text-sm text-neutral-400">
            No catering categories available right now.
          </div>
        )}

        {!loading && !error && categories.length > 0 && (
          <motion.div
            variants={gridVariants}
            initial={reduceMotion ? false : "hidden"}
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className={`${GRID} [perspective:1200px]`}
          >
            {categories.map((cat, idx) => (
              <motion.div
                key={cat.id}
                variants={cardVariants}
                whileHover={reduceMotion ? undefined : "hover"}
                whileTap={{ scale: 0.97 }}
                className="h-80"
              >
                <motion.div
                  animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
                  transition={{ duration: 4, delay: idx * 0.35, repeat: Infinity, ease: "easeInOut" }}
                  className="group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 shadow-xl transition-[border-color,box-shadow] duration-300 hover:border-red-500/60 hover:shadow-[0_24px_55px_-15px_rgba(220,38,38,0.65)]"
                >
                  <Link
                    href={`/packages?category=${encodeURIComponent(cat.slug || cat.name)}`}
                    className="block h-full w-full rounded-2xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-amber-400"
                  >
                    <Image
                      src={cat.image || FALLBACK_IMAGE}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
                      className="object-cover transition-transform duration-700 group-hover:rotate-2 group-hover:scale-[1.15]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent" />
                    <div className="absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-[left] duration-700 group-hover:left-[150%]" />

                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <div className="mb-3 flex size-10 items-center justify-center rounded-xl border border-amber-400/30 bg-red-600/90 shadow-lg transition-transform duration-500 group-hover:rotate-[360deg]">
                        <UtensilsCrossed className="h-5 w-5" />
                      </div>
                      <h3 className="font-heading text-base font-bold">{cat.name}</h3>
                      {cat.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-neutral-300">{cat.description}</p>
                      )}
                    </div>
                  </Link>
                </motion.div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}