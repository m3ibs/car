import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { CarCard } from "@/components/car-card";
import { SearchSection } from "@/components/search-section";
import { CarPost } from "@shared/schema";
import { Language, translations } from "@/lib/i18n";

interface HomeProps {
  currentLang: Language;
}

export default function Home({ currentLang }: HomeProps) {
  const [searchFilters, setSearchFilters] = useState<{ brand?: string; model?: string }>({});
  const t = translations[currentLang];

  const { data: cars = [], isLoading } = useQuery<CarPost[]>({
    queryKey: ["/api/car-posts", "active", searchFilters.brand, searchFilters.model],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append("status", "active");
      if (searchFilters.brand) params.append("brand", searchFilters.brand);
      if (searchFilters.model) params.append("model", searchFilters.model);
      
      const response = await fetch(`/api/car-posts?${params}`);
      if (!response.ok) throw new Error("Failed to fetch cars");
      return response.json();
    },
  });

  const handleSearch = (brand: string, model: string) => {
    setSearchFilters({ brand: brand || undefined, model: model || undefined });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-deep-red mx-auto mb-4"></div>
          <p className="text-charcoal font-semibold">{t.loading}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <SearchSection currentLang={currentLang} onSearch={handleSearch} />
      
      <section className="container mx-auto px-4 py-12">
        <h3 className="text-3xl font-bold text-charcoal mb-8 text-center" data-testid="text-featured-title">
          {t.featuredTitle}
        </h3>
        
        {cars.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-silver-gray text-lg" data-testid="text-no-cars">
              {currentLang === "ar" ? "لا توجد سيارات متاحة حالياً" : "No cars available at the moment"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" data-testid="grid-cars">
            {cars.map((car) => (
              <CarCard 
                key={car.id} 
                car={car} 
                currentLang={currentLang}
                onViewDetails={(id) => console.log("View details:", id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
