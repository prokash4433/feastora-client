"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CheckCircle2, FileText, PartyPopper, Search } from "lucide-react";

const STEPS = [
  {
    title: "Explore Catering Packages",
    description: "Browse curated menus and compare pricing per person, categories, and guest minimums.",
    icon: Search,
  },
  {
    title: "Submit Your Event Requirements",
    description: "Share your event date, venue location, guest count, and preferred culinary selections.",
    icon: FileText,
  },
  {
    title: "Confirm Your Quotation",
    description: "Review your tailored quote, request any adjustments, and confirm your booking.",
    icon: CheckCircle2,
  },
  {
    title: "Enjoy Your Event",
    description: "Relax with your guests while our verified catering partners prepare and serve.",
    icon: PartyPopper,
  },
];

/* Mouse-reactive dots and lines */
function InteractiveBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const box = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !box || !ctx) return;

    let frame = 0;
    let dots: { x: number; y: number; vx: number; vy: number }[] = [];
    const mouse = { x: -999, y: -999 };

    const resize = () => {
      canvas.width = box.offsetWidth;
      canvas.height = box.offsetHeight;
      dots = Array.from({ length: Math.min(90, Math.floor(canvas.width / 14)) }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: Math.random() - 0.5,
        vy: Math.random() - 0.5,
      }));
    };

    const line = (ax: number, ay: number, bx: number, by: number, alpha: number) => {
      ctx.strokeStyle = `rgba(220,80,80,${alpha})`;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (mouse.x > -999) {
        const glow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 260);
        glow.addColorStop(0, "rgba(170,0,0,0.35)");
        glow.addColorStop(1, "rgba(170,0,0,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      dots.forEach((d, i) => {
        if (!reduce) {
          d.x += d.vx;
          d.y += d.vy;
        }
        if (d.x < 0 || d.x > canvas.width) d.vx *= -1;
        if (d.y < 0 || d.y > canvas.height) d.vy *= -1;

        const near = Math.hypot(d.x - mouse.x, d.y - mouse.y);
        if (near < 190) line(d.x, d.y, mouse.x, mouse.y, 1 - near / 190);

        for (let j = i + 1; j < dots.length; j++) {
          const q = dots[j];
          if (!q) continue;
          const dist = Math.hypot(d.x - q.x, d.y - q.y);
          if (dist < 110) line(d.x, d.y, q.x, q.y, 0.25 * (1 - dist / 110));
        }

        ctx.fillStyle = "rgba(230,120,120,0.6)";
        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });

      frame = requestAnimationFrame(draw);
    };

    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const leave = () => {
      mouse.x = -999;
      mouse.y = -999;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(box);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);
    resize();
    draw();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
    };
  }, [reduce]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

export function HowItWorksSection() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (paused || reduce) return;
    const timer = setInterval(() => setActive((a) => (a + 1) % STEPS.length), 2500);
    return () => clearInterval(timer);
  }, [paused, reduce]);

  return (
    <motion.section
      animate={reduce ? undefined : { backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"] }}
      transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      style={{
        backgroundImage: "linear-gradient(130deg,#2b0000,#050000,#3d0000,#000000,#2b0000)",
        backgroundSize: "350% 350%",
      }}
      className="relative overflow-hidden bg-black py-20 text-white md:py-28"
    >
      <InteractiveBackground />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto mb-16 max-w-2xl text-center"
        >
          <motion.h2
            animate={reduce ? undefined : { backgroundPosition: ["200% 0%", "-50% 0%"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            style={{
              backgroundImage: "linear-gradient(100deg,#fff 35%,#ff7a7a 50%,#fff 65%)",
              backgroundSize: "250% 100%",
            }}
            className="bg-clip-text font-heading text-3xl font-bold text-transparent sm:text-4xl lg:text-5xl"
          >
            How Feastora Works
          </motion.h2>
          <p className="mt-3 text-neutral-400">Book your catering in four simple steps.</p>
        </motion.div>

        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ title, description, icon: Icon }, i) => {
            const on = active === i;
            return (
              <motion.li
                key={title}
                initial={{ opacity: 0, y: 34 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                animate={{ scale: on ? 1.05 : 1 }}
                transition={{ duration: 0.4 }}
                onMouseEnter={() => {
                  setActive(i);
                  setPaused(true);
                }}
                onMouseLeave={() => setPaused(false)}
                className={`relative rounded-3xl border px-6 py-9 text-center shadow-2xl backdrop-blur-md transition-colors duration-500 ${on ? "border-red-500/60 bg-[#2a0505]" : "border-white/10 bg-white/[0.04]"
                  }`}
              >
                <motion.div
                  animate={reduce ? undefined : { y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, delay: i * 0.4 }}
                  className="relative mx-auto mb-7 flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-[#990f0f] to-[#4a0000]"
                >
                  <motion.span
                    aria-hidden="true"
                    animate={reduce ? undefined : { rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    className="absolute -inset-2 rounded-full bg-[conic-gradient(transparent_55%,#d62828,#ff9a9a)] [mask:radial-gradient(farthest-side,transparent_calc(100%-3px),#000_0)]"
                  />
                  <Icon className="size-9" />
                </motion.div>

                <p className="text-xs font-bold uppercase tracking-widest text-red-400">Step {i + 1}</p>
                <h3 className="mt-2 font-heading text-lg font-bold">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-400">{description}</p>

                {on && (
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 2.4, ease: "linear" }}
                    className="absolute inset-x-6 bottom-3 h-1 origin-left rounded-full bg-gradient-to-r from-[#770000] to-[#ff5a5a]"
                  />
                )}
              </motion.li>
            );
          })}
        </ol>
      </div>
    </motion.section>
  );
}