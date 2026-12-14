"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const LINKS = [
  ["/", "Today"],
  ["/check-in", "Check-in"],
  ["/progress", "Progress"],
  ["/library", "Library"],
  ["/vocabulary", "Vocabulary"],
  ["/settings", "Settings"],
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const active = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="border-b">
        <nav className="mx-auto flex w-full max-w-3xl items-center gap-1 px-4 py-2 text-sm">
          <Link href="/" className="mr-3 hidden font-mono text-xs tracking-widest uppercase sm:inline">
            Speak Daily
          </Link>
          <div className="-mx-1 flex flex-1 items-center gap-1 overflow-x-auto">
            {LINKS.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "rounded-md px-2 py-1.5 whitespace-nowrap transition-colors",
                  active(href)
                    ? "text-foreground bg-muted"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
              </Link>
            ))}
          </div>
          <ThemeToggle />
        </nav>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-8">
        {children}
      </main>
      <footer className="text-muted-foreground mx-auto w-full max-w-3xl px-4 pb-8 text-xs">
        Everything you record stays in this browser. Nothing is uploaded unless you connect your YouTube channel.
      </footer>
    </>
  );
}

/** Small uppercase label used above sections, as on the reference site. */
export function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <h2 className={cn("text-muted-foreground font-mono text-xs tracking-widest uppercase", className)}>
      {children}
    </h2>
  );
}
