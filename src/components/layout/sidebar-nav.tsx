"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Map, FolderOpen, ClipboardCheck, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { href: "/map", label: "Map", icon: Map },
  { href: "/projects", label: "Projects", icon: FolderOpen },
  { href: "/verifications", label: "Verifications", icon: ClipboardCheck },
];

export function SidebarNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <nav className="flex flex-col h-full w-56 border-r bg-card p-4">
      <div className="mb-8">
        <h1 className="text-lg font-bold">Installation Tracker</h1>
        <p className="text-xs text-muted-foreground">Chimneys for Africa</p>
      </div>

      <div className="flex flex-col gap-1 flex-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </div>

      <Button
        variant="ghost"
        size="sm"
        className="justify-start gap-3 text-muted-foreground"
        onClick={handleSignOut}
      >
        <LogOut size={18} />
        Sign out
      </Button>
    </nav>
  );
}
