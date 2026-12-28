import {
  CalendarCheck,
  CreditCard,
  DollarSign,
  Layers,
  ShieldCheck,
} from "lucide-react";

const BENEFITS = [
  {
    title: "Verified Catering Partners",
    description:
      "Every caterer is vetted for culinary excellence, hygiene standards, and punctual service.",
    icon: ShieldCheck,
  },
  {
    title: "Flexible Catering Packages",
    description:
      "Customize menus, serving styles, and guest counts to match your exact event vision.",
    icon: Layers,
  },
  {
    title: "Transparent Pricing",
    description:
      "Clear per-person rates and itemized quotations with zero hidden fees or surprises.",
    icon: DollarSign,
  },
  {
    title: "Easy Booking Management",
    description:
      "Track requests, approvals, and event timelines from one intuitive dashboard.",
    icon: CalendarCheck,
  },
  {
    title: "Secure Online Payments",
    description:
      "Protected Stripe-powered checkout with our Pay After Service Completion guarantee.",
    icon: CreditCard,
  },
];

const BACKGROUND = [
  "radial-gradient(700px 450px at 10% 0%, rgba(120,0,0,0.28), transparent 70%)",
  "radial-gradient(700px 500px at 95% 45%, rgba(100,0,0,0.25), transparent 70%)",
  "radial-gradient(800px 420px at 35% 110%, rgba(100,0,0,0.2), transparent 70%)",
  "linear-gradient(135deg, #120000 0%, #030000 35%, #0e0000 68%, #000000 100%)",
].join(", ");

export function WhyChooseSection() {
  return (
    <section
      style={{ backgroundImage: BACKGROUND }}
      className="relative overflow-hidden bg-black py-20 text-white md:py-28"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-red-400">
            The Feastora Standard
          </p>
          <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Why Choose Feastora?
          </h2>
          <p className="mt-3 text-sm text-neutral-400 sm:text-base">
            Designed for discerning hosts who expect effortless planning and unforgettable dining.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {BENEFITS.map(({ title, description, icon: Icon }) => (
            <div
              key={title}
              className="flex flex-col items-center rounded-3xl border border-white/10 bg-white/[0.03] px-5 py-9 text-center shadow-2xl backdrop-blur-md hover:border-red-500/50 hover:bg-[#1c0303]"
            >
              <div className="mb-7 flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-[#880d0d] to-[#3a0000] ring-2 ring-red-500/50 ring-offset-4 ring-offset-[#080000]">
                <Icon className="size-9" />
              </div>
              <h3 className="font-heading text-lg font-bold">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}