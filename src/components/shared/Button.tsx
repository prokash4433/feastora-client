/**
 * The single button used across the whole product (FR-110: "use the same button
 * style throughout the website").
 *
 * Re-exports the shadcn/ui Button so feature code imports one component and
 * never styles raw <button> elements. For the prop type use
 * `ComponentProps<typeof Button>`.
 */
export { Button, buttonVariants } from "@/components/ui/button";
