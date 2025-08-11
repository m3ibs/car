import { Button } from "@/components/ui/button";
import { Languages } from "lucide-react";
import { Language } from "@/lib/i18n";

interface LanguageToggleProps {
  currentLang: Language;
  onToggle: () => void;
  toggleText: string;
}

export function LanguageToggle({ currentLang, onToggle, toggleText }: LanguageToggleProps) {
  return (
    <Button
      onClick={onToggle}
      className="bg-gold-accent hover:bg-yellow-600 text-white flex items-center gap-2"
      data-testid="button-language-toggle"
    >
      <Languages className="w-4 h-4" />
      <span>{toggleText}</span>
    </Button>
  );
}
