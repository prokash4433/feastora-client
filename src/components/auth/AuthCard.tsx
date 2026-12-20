import { ChefHat } from "lucide-react";

/**
 * The dark, red-glowing form card from the reference design: chef-hat mark,
 * title and subtitle, then whatever fields the page passes in.
 */
interface AuthCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <div className="w-full max-w-lg rounded-2xl border border-red-600/40 bg-neutral-950/90 p-6 shadow-[0_0_60px_-18px_rgba(220,38,38,0.55)] sm:p-8">
      <div className="flex flex-col items-center text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-red-500/40 bg-red-600/10">
          <ChefHat
            className="h-7 w-7 text-red-500"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </span>
        <h2 className="mt-4 font-heading text-2xl font-semibold text-white sm:text-3xl">
          {title}
        </h2>
        {subtitle && <p className="mt-1.5 text-sm text-neutral-400">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
