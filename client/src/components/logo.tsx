import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showText?: boolean;
  variant?: "default" | "white" | "dark";
}

export default function Logo({ className, showText = true, variant = "default" }: LogoProps) {
  const colors = {
    default: {
      primary: "#3B82F6",
      secondary: "#1E40AF",
      accent: "#F59E0B"
    },
    white: {
      primary: "#FFFFFF",
      secondary: "#F3F4F6",
      accent: "#F59E0B"
    },
    dark: {
      primary: "#1F2937",
      secondary: "#374151",
      accent: "#F59E0B"
    }
  };

  const theme = colors[variant];

  return (
    <div className={cn("flex items-center", className)}>
      {/* Modern Logo Icon */}
      <div className="relative mr-3">
        <svg 
          width="40" 
          height="40" 
          viewBox="0 0 40 40" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-sm"
        >
          {/* Background Circle */}
          <circle cx="20" cy="20" r="18" fill={theme.primary} opacity="0.1"/>
          
          {/* Main Container/Warehouse Shape */}
          <rect x="8" y="12" width="24" height="20" rx="2" fill={theme.primary}/>
          
          {/* Shelves/Racks */}
          <rect x="10" y="15" width="6" height="2" rx="1" fill={theme.secondary}/>
          <rect x="10" y="19" width="6" height="2" rx="1" fill={theme.secondary}/>
          <rect x="10" y="23" width="6" height="2" rx="1" fill={theme.secondary}/>
          <rect x="10" y="27" width="6" height="2" rx="1" fill={theme.secondary}/>
          
          <rect x="17" y="15" width="6" height="2" rx="1" fill={theme.secondary}/>
          <rect x="17" y="19" width="6" height="2" rx="1" fill={theme.secondary}/>
          <rect x="17" y="23" width="6" height="2" rx="1" fill={theme.secondary}/>
          <rect x="17" y="27" width="6" height="2" rx="1" fill={theme.secondary}/>
          
          <rect x="24" y="15" width="6" height="2" rx="1" fill={theme.secondary}/>
          <rect x="24" y="19" width="6" height="2" rx="1" fill={theme.secondary}/>
          <rect x="24" y="23" width="6" height="2" rx="1" fill={theme.secondary}/>
          <rect x="24" y="27" width="6" height="2" rx="1" fill={theme.secondary}/>
          
          {/* Barcode Symbol */}
          <rect x="28" y="8" width="8" height="8" rx="1" fill={theme.accent} opacity="0.9"/>
          <rect x="29" y="10" width="1" height="4" fill="white"/>
          <rect x="31" y="10" width="1" height="4" fill="white"/>
          <rect x="33" y="10" width="2" height="4" fill="white"/>
          
          {/* Highlight/Glow Effect */}
          <rect x="8" y="12" width="24" height="4" rx="2" fill="white" opacity="0.2"/>
        </svg>
      </div>
      
      {showText && (
        <div className="flex flex-col">
          <span className={cn(
            "text-xl font-bold tracking-tight",
            variant === "white" ? "text-white" : "text-gray-900"
          )}>
            WarehouseTrack
          </span>
          <span className={cn(
            "text-xs tracking-wide uppercase",
            variant === "white" ? "text-gray-200" : "text-gray-500"
          )}>
            Smart Storage
          </span>
        </div>
      )}
    </div>
  );
}