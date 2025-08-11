import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import { Car } from "lucide-react";
import { LanguageToggle } from "@/components/language-toggle";
import { Navigation } from "@/components/navigation";
import Home from "@/pages/home";
import CreatePost from "@/pages/create-post";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";
import { Language, translations } from "@/lib/i18n";

function App() {
  const [currentLang, setCurrentLang] = useState<Language>("ar");
  const t = translations[currentLang];

  useEffect(() => {
    // Set document direction and font based on language
    const html = document.documentElement;
    html.setAttribute("dir", currentLang === "ar" ? "rtl" : "ltr");
    html.setAttribute("lang", currentLang);
    
    if (currentLang === "ar") {
      document.body.classList.add("font-arabic");
      document.body.classList.remove("font-english");
    } else {
      document.body.classList.add("font-english");
      document.body.classList.remove("font-arabic");
    }
  }, [currentLang]);

  const toggleLanguage = () => {
    setCurrentLang(currentLang === "ar" ? "en" : "ar");
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-gray-50">
          {/* Header */}
          <header className="bg-white shadow-lg border-b-4 border-deep-red">
            <div className="container mx-auto px-4 py-4">
              <div className="flex justify-between items-center">
                {/* Logo */}
                <div className="flex items-center space-x-reverse space-x-4">
                  <div className="bg-deep-red text-white p-3 rounded-xl">
                    <Car className="text-2xl" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-charcoal" data-testid="text-site-title">
                      {t.siteTitle}
                    </h1>
                    <p className="text-silver-gray text-sm" data-testid="text-site-subtitle">
                      {t.siteSubtitle}
                    </p>
                  </div>
                </div>
                
                {/* Language Toggle */}
                <LanguageToggle
                  currentLang={currentLang}
                  onToggle={toggleLanguage}
                  toggleText={t.langToggleText}
                />
              </div>
              
              {/* Navigation */}
              <Navigation translations={t} currentLang={currentLang} />
            </div>
          </header>

          {/* Main Content */}
          <main>
            <Switch>
              <Route path="/" component={() => <Home currentLang={currentLang} />} />
              <Route path="/create" component={() => <CreatePost currentLang={currentLang} />} />
              <Route path="/profile" component={() => <Profile currentLang={currentLang} />} />
              <Route component={NotFound} />
            </Switch>
          </main>
        </div>
        
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
