import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Heart, Search, Sparkles, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Sparkles, label: "おすすめ" },
    { href: "/search", icon: Search, label: "探す・比較" },
    { href: "/collection", icon: Heart, label: "マイリスト" },
    { href: "/diagnosis", icon: BookOpen, label: "診断" },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0 flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto h-16 flex items-center justify-center md:justify-start px-4">
          <Link href="/" className="font-serif text-xl font-bold text-primary flex items-center gap-2">
            <span className="text-2xl">🍫</span> ChocoLife
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto p-4 md:p-6 lg:p-8 animate-in fade-in duration-500">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border pb-safe">
        <div className="flex justify-around items-center h-16">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors duration-200",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className={cn("w-6 h-6", isActive && "fill-primary/20")} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Desktop Sidebar/Navigation could be added here for larger screens if needed */}
    </div>
  );
}
