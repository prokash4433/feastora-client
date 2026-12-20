import { CalendarCheck, Check, ChefHat, ShieldCheck } from "lucide-react";

/**
 * Two-panel auth layout from the assignment reference: a dark culinary visual
 * panel (welcome copy + feature bullets) beside the form card (FR-010–FR-016).
 *
 * The visual side is built from layered CSS gradients in the black/red brand
 * because no photography is available yet (OPEN-07). To swap in real food
 * photography later, drop an `<Image src="/images/auth/banquet.jpg" fill />`
 * into the `<aside>` behind the gradients — nothing else changes.
 */
interface AuthShellProps {
  eyebrow: string;
  headline: string;
  intro: string;
  children: React.ReactNode;
}

const HIGHLIGHTS = [
  {
    icon: ChefHat,
    title: "Premium Catering",
    text: "Curated menus from verified catering professionals.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted Service",
    text: "Secure bookings, transparent pricing, real reviews.",
  },
  {
    icon: CalendarCheck,
    title: "Memorable Events",
    text: "From intimate dinners to grand celebrations.",
  },
] as const;

const BENEFITS = [
  "Access Premium Services",
  "Manage Your Events",
  "Get Personalized Recommendations",
] as const;

export function AuthShell({ eyebrow, headline, intro, children }: AuthShellProps) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-black md:min-h-[calc(100vh-5rem)] lg:flex-row">
      {/* Visual panel — welcome copy + feature bullets (reference layout) */}
      <aside className="relative overflow-hidden border-b border-white/10 lg:w-[46%] lg:border-b-0 lg:border-r">
        {/* Photography stand-in (OPEN-07): layered gradients in brand red */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_0%,rgba(220,38,38,0.35),transparent_55%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_95%_100%,rgba(127,29,29,0.5),transparent_55%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.25)_0%,rgba(0,0,0,0.7)_100%)]"
        />
        <ChefHat
          aria-hidden="true"
          className="absolute -top-10 -right-12 h-64 w-64 text-white/[0.04] sm:h-80 sm:w-80"
          strokeWidth={1}
        />

        <div className="relative z-10 flex h-full flex-col justify-center gap-8 px-6 py-12 sm:px-10 lg:px-14 lg:py-16">
          <div>
            <p className="text-xs font-semibold tracking-[0.35em] text-red-500 uppercase">
              {eyebrow}
            </p>
            <h1 className="mt-4 font-heading text-3xl leading-tight font-semibold text-white sm:text-4xl xl:text-[2.75rem]">
              {headline}
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-400 sm:text-base">
              {intro}
            </p>
          </div>

          {/* Feature highlights — desktop only, keeps the mobile view compact */}
          <ul className="hidden gap-3 lg:flex lg:flex-col">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-black/40 p-3.5 backdrop-blur-sm"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-500/30 bg-red-600/15">
                  <Icon className="h-5 w-5 text-red-500" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-white">{title}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-neutral-400">
                    {text}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          {/* Benefits bullets */}
          <ul className="hidden gap-2.5 lg:flex lg:flex-col">
            {BENEFITS.map((benefit) => (
              <li
                key={benefit}
                className="flex items-center gap-2.5 text-sm text-neutral-300"
              >
                <Check className="h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8 sm:py-14">
        {children}
      </main>
    </div>
  );
}
