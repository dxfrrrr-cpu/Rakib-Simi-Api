import { Link, useLocation } from "wouter";
import { MessageCircle, BookOpen, Trophy, User } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [location] = useLocation();

  const links = [
    { href: "/chat", label: "Chat", icon: MessageCircle },
    { href: "/teach", label: "Teach Bot", icon: BookOpen },
    { href: "/teachers", label: "Leaderboard", icon: Trophy },
    { href: "/owner", label: "Creator", icon: User },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2 transition-transform hover:scale-105">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold text-xl shadow-lg">
            B
          </div>
          <span className="text-xl font-bold tracking-tight text-primary">Beby Bot</span>
        </Link>
        <div className="flex items-center gap-1 md:gap-2">
          {links.map((link) => {
            const isActive = location === link.href;
            return (
              <Button
                key={link.href}
                variant={isActive ? "default" : "ghost"}
                size="sm"
                asChild
                className={`hidden md:flex gap-2 rounded-full ${isActive ? "shadow-md" : ""}`}
              >
                <Link href={link.href}>
                  <link.icon className="h-4 w-4" />
                  <span>{link.label}</span>
                </Link>
              </Button>
            );
          })}
          
          {/* Mobile Nav */}
          <div className="flex md:hidden items-center gap-1">
            {links.map((link) => {
              const isActive = location === link.href;
              return (
                <Button
                  key={link.href}
                  variant={isActive ? "default" : "ghost"}
                  size="icon"
                  asChild
                  className="rounded-full"
                >
                  <Link href={link.href}>
                    <link.icon className="h-5 w-5" />
                  </Link>
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background selection:bg-primary/20">
      <Navbar />
      <main className="flex-1 w-full relative">
        {/* Decorative background elements */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[120px]" />
          <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] rounded-full bg-secondary/5 blur-[120px]" />
          <div className="absolute -bottom-[20%] left-[20%] w-[60%] h-[60%] rounded-full bg-accent/5 blur-[120px]" />
        </div>
        <div className="relative z-10 w-full h-full">
          {children}
        </div>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground border-t bg-background/50">
        <p>Made with 💜 by Rakib Islam</p>
      </footer>
    </div>
  );
}
