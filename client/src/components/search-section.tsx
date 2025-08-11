import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Search } from "lucide-react";
import { useState } from "react";
import { Language, translations } from "@/lib/i18n";
import { carModels } from "@/lib/car-data";

interface SearchSectionProps {
  currentLang: Language;
  onSearch: (brand: string, model: string) => void;
}

export function SearchSection({ currentLang, onSearch }: SearchSectionProps) {
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const t = translations[currentLang];

  const handleBrandChange = (brand: string) => {
    setSelectedBrand(brand);
    setSelectedModel(""); // Reset model when brand changes
  };

  const handleSearch = () => {
    onSearch(selectedBrand, selectedModel);
  };

  const availableModels = selectedBrand ? carModels[selectedBrand as keyof typeof carModels] || [] : [];

  return (
    <section className="bg-gradient-to-l from-deep-red to-red-700 text-white py-12">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center mb-8" data-testid="text-search-title">
          {t.searchTitle}
        </h2>
        <Card className="max-w-4xl mx-auto bg-white rounded-xl shadow-xl">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-charcoal font-semibold mb-2">
                  {t.brandLabel}
                </label>
                <Select value={selectedBrand} onValueChange={handleBrandChange} data-testid="select-search-brand">
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t.selectBrand} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="toyota">تويوتا</SelectItem>
                    <SelectItem value="nissan">نيسان</SelectItem>
                    <SelectItem value="honda">هوندا</SelectItem>
                    <SelectItem value="ford">فورد</SelectItem>
                    <SelectItem value="chevrolet">شيفروليه</SelectItem>
                    <SelectItem value="hyundai">هيونداي</SelectItem>
                    <SelectItem value="kia">كيا</SelectItem>
                    <SelectItem value="mercedes">مرسيدس</SelectItem>
                    <SelectItem value="bmw">بي إم دبليو</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-charcoal font-semibold mb-2">
                  {t.modelLabel}
                </label>
                <Select 
                  value={selectedModel} 
                  onValueChange={setSelectedModel} 
                  disabled={!selectedBrand}
                  data-testid="select-search-model"
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={selectedBrand ? t.selectModel : t.selectModel} />
                  </SelectTrigger>
                  <SelectContent>
                    {availableModels.map((model) => (
                      <SelectItem key={model} value={model}>
                        {model}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-end">
                <Button
                  onClick={handleSearch}
                  className="w-full bg-deep-red hover:bg-red-700 text-white font-semibold flex items-center justify-center gap-2"
                  data-testid="button-search"
                >
                  <Search className="w-4 h-4" />
                  <span>{t.searchBtn}</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
