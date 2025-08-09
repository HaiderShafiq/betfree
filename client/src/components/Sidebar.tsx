import { Link, useLocation } from "wouter";
import { Home, Heart, BarChart3, Users, Settings } from "lucide-react";

export default function Sidebar() {
  const [location] = useLocation();

  const navItems = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/motivation", icon: Heart, label: "Motivation" },
    { path: "/urge-tracker", icon: BarChart3, label: "Urge Tracker" },
    { path: "/accountability", icon: Users, label: "Accountability" },
    { path: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <aside className="hidden md:block fixed left-0 top-0 h-screen w-64 bg-white border-r border-gray-200 z-40">
      <div className="p-6">
        <div className="flex items-center mb-8">
          <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center mr-3">
            <Heart className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">BetFree</h1>
        </div>
        
        <nav className="space-y-2">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = location === path;
            return (
              <Link
                key={path}
                href={path}
                data-testid={`sidebar-${label.toLowerCase().replace(' ', '-')}`}
                className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? "text-primary-600 bg-primary-50"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Icon className="w-5 h-5 mr-3" />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
