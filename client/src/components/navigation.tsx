import { Button } from "@/components/ui/button";
import { Home, Plus, User } from "lucide-react";
import { useLocation } from "wouter";
import { Language } from "@/lib/i18n";

interface NavigationProps {
  translations: any;
  currentLang: Language;
}

export function Navigation({ translations, currentLang }: NavigationProps) {
  const [location, setLocation] = useLocation();

  const navItems = [
    { path: "/", key: "homeNav", icon: Home, testId: "nav-home" },
    { path: "/create", key: "createNav", icon: Plus, testId: "nav-create" },
    { path: "/profile", key: "profileNav", icon: User, testId: "nav-profile" },
  ];

  return (
    <nav className="mt-6">
      <div className="flex space-x-reverse space-x-6 border-b">
        {navItems.map(({ path, key, icon: Icon, testId }) => {
          const isActive = location === path;
          return (
            <Button
              key={path}
              variant="ghost"
              onClick={() => setLocation(path)}
              className={`px-6 py-3 font-semibold border-b-2 transition-colors ${
                isActive
                  ? "border-deep-red text-deep-red"
                  : "border-transparent text-silver-gray hover:text-deep-red"
              }`}
              data-testid={testId}
            >
              <Icon className={`w-4 h-4 ${currentLang === "ar" ? "ml-2" : "mr-2"}`} />
              <span>{translations[key]}</span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}
