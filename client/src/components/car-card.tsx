import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CarPost } from "@shared/schema";
import { Language, translations } from "@/lib/i18n";
import { formatPrice, calculateCommission } from "@/lib/car-data";

interface CarCardProps {
  car: CarPost;
  currentLang: Language;
  onMarkAsSold?: (id: string) => void;
  onViewDetails?: (id: string) => void;
  showActions?: boolean;
}

export function CarCard({ car, currentLang, onMarkAsSold, onViewDetails, showActions = false }: CarCardProps) {
  const t = translations[currentLang];
  
  const getStatusBadge = (status: string) => {
    const statusColors = {
      active: "bg-green-100 text-green-800",
      sold: "bg-yellow-100 text-yellow-800",
      pending_payment: "bg-blue-100 text-blue-800",
    };
    
    return (
      <Badge className={statusColors[status as keyof typeof statusColors] || "bg-gray-100 text-gray-800"}>
        {t.status[status as keyof typeof t.status] || status}
      </Badge>
    );
  };

  const getPriceDisplay = () => {
    if (car.status === "sold") {
      return (
        <span className="text-2xl font-bold text-silver-gray line-through">
          {car.priceRange}
        </span>
      );
    }
    return (
      <span className="text-2xl font-bold text-deep-red">
        {car.priceRange}
      </span>
    );
  };

  const getCarTypeTranslation = (type: string) => {
    return t.carTypes[type as keyof typeof t.carTypes] || type;
  };

  const getBrandTranslation = (brand: string) => {
    return t.carBrands[brand as keyof typeof t.carBrands] || brand;
  };

  return (
    <Card className="car-card bg-white rounded-xl shadow-lg overflow-hidden" data-testid={`card-car-${car.id}`}>
      {car.images && car.images.length > 0 ? (
        <img 
          src={car.images[0]} 
          alt={`${getBrandTranslation(car.carBrand)} ${car.carModel}`}
          className="w-full h-48 object-cover"
          data-testid={`img-car-${car.id}`}
        />
      ) : (
        <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
          <span className="text-gray-500">No Image</span>
        </div>
      )}
      
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h4 className="text-xl font-bold text-charcoal" data-testid={`text-car-title-${car.id}`}>
              {getBrandTranslation(car.carBrand)} {car.carModel} {car.year}
            </h4>
            <p className="text-silver-gray" data-testid={`text-car-type-${car.id}`}>
              {getCarTypeTranslation(car.carType)}
            </p>
          </div>
          {getStatusBadge(car.status)}
        </div>
        
        <div className="flex justify-between items-center">
          <div data-testid={`text-car-price-${car.id}`}>
            {getPriceDisplay()}
          </div>
          
          {showActions ? (
            <div className="flex gap-2">
              {car.status === "active" && onMarkAsSold && (
                <Button
                  size="sm"
                  className="bg-yellow-500 hover:bg-yellow-600 text-white"
                  onClick={() => onMarkAsSold(car.id)}
                  data-testid={`button-mark-sold-${car.id}`}
                >
                  {t.markAsSold}
                </Button>
              )}
              {onViewDetails && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onViewDetails(car.id)}
                  data-testid={`button-view-details-${car.id}`}
                >
                  {t.viewPost}
                </Button>
              )}
            </div>
          ) : (
            <Button
              className={car.status === "sold" ? "bg-gray-400 cursor-not-allowed" : "bg-deep-red hover:bg-red-700"}
              disabled={car.status === "sold"}
              onClick={() => onViewDetails?.(car.id)}
              data-testid={`button-details-${car.id}`}
            >
              {car.status === "sold" ? t.sold : t.details}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
