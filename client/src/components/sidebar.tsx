import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { BarChart3, Files, Layers, QrCode, Menu, X, Building2 } from "lucide-react";
import { Button } from "./ui/button";
import Logo from "./logo";

const navigationItems = [
  {
    name: "Dashboard",
    href: "/",
    icon: BarChart3,
  },
  {
    name: "Hospital",
    href: "/hospital",
    icon: Building2,
  },
  {
    name: "Racks",
    href: "/racks",
    icon: Layers,
  },
  {
    name: "Files",
    href: "/files",
    icon: Files,
  },
  {
    name: "Scanner",
    href: "/scanner",
    icon: QrCode,
  },
  {
    name: "Reports",
    href: "/reports",
    icon: BarChart3,
  },
];

export default function Sidebar() {
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="bg-white shadow-md"
        >
          {isMobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </Button>
      </div>

      {/* Overlay for mobile */}
      {isMobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 sidebar-modern shadow-xl transform transition-transform duration-300",
        isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="flex items-center justify-center h-16 px-4 border-b border-gray-100/60">
          <Logo showText={true} />
        </div>
        
        <nav className="mt-8 px-4">
          <ul className="space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              
              return (
                <li key={item.name}>
                  <Link href={item.href}>
                    <a 
                      className={cn(
                        "flex items-center px-4 py-3 text-gray-600 rounded-xl hover:bg-white/50 hover:text-gray-900 transition-all duration-200 group",
                        isActive && "bg-gradient-to-r from-blue-50 to-blue-100/50 text-blue-700 shadow-sm border border-blue-100/60"
                      )}
                      onClick={() => setIsMobileOpen(false)}
                    >
                      <Icon className={cn(
                        "mr-3 h-5 w-5 transition-transform duration-200 group-hover:scale-110",
                        isActive && "text-blue-600"
                      )} />
                      <span className="font-medium">{item.name}</span>
                    </a>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </>
  );
}
