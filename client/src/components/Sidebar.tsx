import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { FileText, Star, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  className?: string;
  onNewNote: () => void;
}

export function Sidebar({ className, onNewNote }: SidebarProps) {
  const [location] = useLocation();

  const links = [
    { href: "/", label: "All Notes", icon: FileText },
    { href: "/favorites", label: "Favorites", icon: Star },
  ];

  return (
    <div className={cn("flex flex-col h-full bg-muted/30 border-r border-border/40 w-64 shrink-0", className)}>
      <div className="p-6">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
            <FileText className="w-5 h-5 text-primary-foreground" />
          </div>
          <h1 className="font-serif text-xl font-bold tracking-tight">Scribe</h1>
        </div>

        <Button 
          onClick={onNewNote}
          className="w-full justify-start gap-2 shadow-md hover:shadow-lg transition-all duration-300" 
          size="lg"
        >
          <Plus className="w-4 h-4" />
          New Note
        </Button>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {links.map((link) => {
          const isActive = location === link.href;
          const Icon = link.icon;
          return (
            <Link key={link.href} href={link.href}>
              <button
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200",
                  isActive
                    ? "bg-white text-primary shadow-sm ring-1 ring-border/50"
                    : "text-muted-foreground hover:bg-black/5 hover:text-foreground"
                )}
              >
                <Icon className={cn("w-4 h-4", isActive && "fill-primary text-primary")} />
                {link.label}
              </button>
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-border/40">
        <p className="text-xs text-muted-foreground font-medium px-2">
          v1.0.0 &bull; Minimal Notes
        </p>
      </div>
    </div>
  );
}
