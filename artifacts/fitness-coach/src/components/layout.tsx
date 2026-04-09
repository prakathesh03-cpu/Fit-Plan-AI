import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Home, Calendar, CheckSquare, MessageSquare, History, Dumbbell } from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { href: "/dashboard", label: "Home", icon: Home },
    { href: "/plan", label: "Plan", icon: Calendar },
    { href: "/checkin", label: "Check-in", icon: CheckSquare },
    { href: "/coach", label: "Coach", icon: MessageSquare },
    { href: "/history", label: "History", icon: History },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-muted/30">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-background border-b z-10 sticky top-0">
        <div className="flex items-center gap-2 text-primary font-bold text-xl">
          <Dumbbell className="h-6 w-6" />
          <span>FitCoach</span>
        </div>
      </div>

      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex w-64 flex-col bg-background border-r p-4 sticky top-0 h-screen overflow-y-auto">
        <div className="flex items-center gap-2 text-primary font-bold text-2xl px-2 mb-8">
          <Dumbbell className="h-7 w-7" />
          <span>FitCoach AI</span>
        </div>
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors font-medium",
              location === item.href 
                ? "bg-primary text-primary-foreground" 
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}>
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0 relative">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t p-2 flex justify-around items-center z-50 safe-area-bottom">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href} className={cn(
            "flex flex-col items-center p-2 rounded-lg min-w-[64px]",
            location === item.href ? "text-primary" : "text-muted-foreground"
          )}>
            <item.icon className="h-6 w-6 mb-1" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
