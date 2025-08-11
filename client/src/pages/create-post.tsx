import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Camera, Upload, X } from "lucide-react";
import { insertCarPostSchema } from "@shared/schema";
import { Language, translations } from "@/lib/i18n";
import { carModels, priceRanges, calculateCommission, formatPrice, generateYears } from "@/lib/car-data";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

interface CreatePostProps {
  currentLang: Language;
}

type FormData = z.infer<typeof insertCarPostSchema>;

export default function CreatePost({ currentLang }: CreatePostProps) {
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedCurrency, setSelectedCurrency] = useState("");
  const [selectedPrice, setSelectedPrice] = useState("");
  const [userId] = useState("SD-12345"); // In real app, get from auth context
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { toast } = useToast();
  const t = translations[currentLang];

  const form = useForm<FormData>({
    resolver: zodResolver(insertCarPostSchema),
    defaultValues: {
      carType: "",
      carBrand: "",
      carModel: "",
      year: "",
      currency: "",
      priceRange: "",
      images: [],
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: FormData & { userId: string }) => {
      const response = await fetch("/api/car-posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create post");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: t.postCreated });
      form.reset();
      setUploadedImages([]);
      setSelectedBrand("");
      setSelectedCurrency("");
      setSelectedPrice("");
      queryClient.invalidateQueries({ queryKey: ["/api/car-posts"] });
    },
    onError: () => {
      toast({ title: t.error, variant: "destructive" });
    },
  });

  const handleImageUpload = (index: number, file: File) => {
    // In a real app, upload to server and get URL
    const url = URL.createObjectURL(file);
    const newImages = [...uploadedImages];
    newImages[index] = url;
    setUploadedImages(newImages);
    
    // Update form data
    const currentImages = form.getValues("images") || [];
    currentImages[index] = url;
    form.setValue("images", currentImages.filter(Boolean));
  };

  const removeImage = (index: number) => {
    const newImages = [...uploadedImages];
    newImages[index] = "";
    setUploadedImages(newImages);
    
    const currentImages = form.getValues("images") || [];
    currentImages.splice(index, 1);
    form.setValue("images", currentImages);
  };

  const handleBrandChange = (brand: string) => {
    setSelectedBrand(brand);
    form.setValue("carBrand", brand);
    form.setValue("carModel", ""); // Reset model
  };

  const handleCurrencyChange = (currency: string) => {
    setSelectedCurrency(currency);
    form.setValue("currency", currency);
    form.setValue("priceRange", ""); // Reset price
    setSelectedPrice("");
  };

  const handlePriceChange = (price: string) => {
    setSelectedPrice(price);
    form.setValue("priceRange", price);
  };

  const availableModels = selectedBrand ? carModels[selectedBrand as keyof typeof carModels] || [] : [];
  const availablePrices = selectedCurrency ? priceRanges[selectedCurrency as keyof typeof priceRanges] || [] : [];
  const years = generateYears();

  const commissionData = selectedPrice ? calculateCommission(selectedPrice) : null;

  const onSubmit = (data: FormData) => {
    createPostMutation.mutate({ ...data, userId });
  };

  const uploadSlots = Array.from({ length: 4 }, (_, index) => {
    const hasImage = uploadedImages[index];
    return (
      <div key={index} className="upload-slot">
        {hasImage ? (
          <div className="relative group">
            <img 
              src={uploadedImages[index]} 
              alt={`Upload ${index + 1}`}
              className="w-full h-24 object-cover rounded border-2 border-gray-300"
            />
            <button
              type="button"
              onClick={() => removeImage(index)}
              className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              data-testid={`button-remove-image-${index}`}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRefs.current[index]?.click()}
            className="w-full h-24 border-2 border-dashed border-gray-300 rounded flex flex-col items-center justify-center hover:border-deep-red transition-colors text-gray-500 hover:text-deep-red"
            data-testid={`button-upload-image-${index}`}
          >
            <Camera className="w-6 h-6 mb-1" />
            <span className="text-xs">{t.uploadText[index]}</span>
          </button>
        )}
        <input
          ref={(el) => (fileInputRefs.current[index] = el)}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleImageUpload(index, file);
          }}
        />
      </div>
    );
  });

  return (
    <div className="container mx-auto px-4 py-12 fade-in">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-charcoal mb-8 text-center" data-testid="text-create-title">
          {t.createTitle}
        </h2>
        
        {/* Payment Alert */}
        <Alert className="mb-8 border-yellow-200 bg-yellow-50">
          <AlertDescription className="flex items-start gap-3">
            <div className="text-yellow-600">💰</div>
            <div>
              <h3 className="font-semibold text-yellow-800 mb-2">{t.paymentAlertTitle}</h3>
              <p className="text-yellow-700 mb-3">{t.paymentAlertText}</p>
              <div className="text-sm text-yellow-600">
                {t.userIdDisplay} <span className="font-mono bg-yellow-100 px-2 py-1 rounded">{userId}</span>
              </div>
            </div>
          </AlertDescription>
        </Alert>

        <Card className="shadow-lg">
          <CardContent className="p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* Image Upload Section */}
                <div>
                  <h3 className="text-xl font-semibold text-charcoal mb-4">{t.imageUploadTitle}</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {uploadSlots}
                  </div>
                </div>

                {/* Car Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Car Type */}
                  <FormField
                    control={form.control}
                    name="carType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.typeLabel}</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} data-testid="select-car-type">
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t.selectType} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="sedan">سيدان</SelectItem>
                            <SelectItem value="hatchback">هاتشباك</SelectItem>
                            <SelectItem value="suv">دفع رباعي</SelectItem>
                            <SelectItem value="truck">شاحنة</SelectItem>
                            <SelectItem value="coupe">كوبيه</SelectItem>
                            <SelectItem value="wagon">واجن</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Car Brand */}
                  <FormField
                    control={form.control}
                    name="carBrand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.brandSelectLabel}</FormLabel>
                        <Select onValueChange={handleBrandChange} value={field.value} data-testid="select-car-brand">
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t.selectBrand} />
                            </SelectTrigger>
                          </FormControl>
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
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Car Model */}
                  <FormField
                    control={form.control}
                    name="carModel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.modelSelectLabel}</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} disabled={!selectedBrand} data-testid="select-car-model">
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={selectedBrand ? t.selectModel : t.selectModel} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {availableModels.map((model) => (
                              <SelectItem key={model} value={model}>
                                {model}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Year */}
                  <FormField
                    control={form.control}
                    name="year"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.yearLabel}</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} data-testid="select-car-year">
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t.selectYear} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {years.map((year) => (
                              <SelectItem key={year} value={year.toString()}>
                                {year}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Currency */}
                  <FormField
                    control={form.control}
                    name="currency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.currencyLabel}</FormLabel>
                        <Select onValueChange={handleCurrencyChange} value={field.value} data-testid="select-currency">
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={t.selectCurrency} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="usd">دولار أمريكي (USD)</SelectItem>
                            <SelectItem value="sdg">جنيه سوداني (SDG)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Price */}
                  <FormField
                    control={form.control}
                    name="priceRange"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.priceLabel}</FormLabel>
                        <Select onValueChange={handlePriceChange} value={field.value} disabled={!selectedCurrency} data-testid="select-price">
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={selectedCurrency ? t.selectPrice : t.selectPrice} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {availablePrices.map((price) => (
                              <SelectItem key={price} value={price}>
                                {price}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Commission Display */}
                {commissionData && (
                  <Card className="bg-gray-50">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-charcoal mb-4">{t.commissionTitle}</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                        <div>
                          <p className="text-sm text-silver-gray">{t.carPriceText}</p>
                          <p className="text-lg font-bold text-charcoal" data-testid="text-car-price">
                            {selectedPrice}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-silver-gray">{t.commissionText}</p>
                          <p className="text-lg font-bold text-deep-red" data-testid="text-commission">
                            {formatPrice(commissionData.commission, commissionData.currency)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-silver-gray">{t.totalText}</p>
                          <p className="text-xl font-bold text-gold-accent" data-testid="text-total">
                            {formatPrice(commissionData.total, commissionData.currency)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Submit Button */}
                <div className="text-center">
                  <Button
                    type="submit"
                    size="lg"
                    className="bg-deep-red hover:bg-red-700 text-white px-8 py-4 text-lg font-semibold"
                    disabled={createPostMutation.isPending}
                    data-testid="button-submit-post"
                  >
                    {createPostMutation.isPending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        {t.loading}
                      </>
                    ) : (
                      <>
                        <Upload className={`w-4 h-4 ${currentLang === "ar" ? "ml-2" : "mr-2"}`} />
                        {t.submitBtn}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
