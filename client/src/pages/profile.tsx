import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { User, Phone } from "lucide-react";
import { CarPost, User as UserType } from "@shared/schema";
import { CarCard } from "@/components/car-card";
import { Language, translations } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";

interface ProfileProps {
  currentLang: Language;
}

export default function Profile({ currentLang }: ProfileProps) {
  const userId = "SD-12345"; // In real app, get from auth context
  const { toast } = useToast();
  const t = translations[currentLang];

  const { data: user } = useQuery<UserType>({
    queryKey: ["/api/users", userId],
  });

  const { data: userPosts = [], isLoading } = useQuery<CarPost[]>({
    queryKey: ["/api/car-posts", "user", userId],
    queryFn: async () => {
      const response = await fetch(`/api/car-posts?userId=${userId}`);
      if (!response.ok) throw new Error("Failed to fetch user posts");
      return response.json();
    },
  });

  const markAsSoldMutation = useMutation({
    mutationFn: async (postId: string) => {
      const response = await fetch(`/api/car-posts/${postId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "sold" }),
      });
      if (!response.ok) throw new Error("Failed to mark as sold");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: t.postMarkedSold });
      queryClient.invalidateQueries({ queryKey: ["/api/car-posts"] });
    },
    onError: () => {
      toast({ title: t.error, variant: "destructive" });
    },
  });

  const handleMarkAsSold = (postId: string) => {
    markAsSoldMutation.mutate(postId);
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
    <div className="container mx-auto px-4 py-12 fade-in">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-charcoal mb-8 text-center" data-testid="text-profile-title">
          {t.profileTitle}
        </h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Profile Info */}
          <div className="lg:col-span-1">
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <div className="w-24 h-24 bg-deep-red rounded-full flex items-center justify-center mx-auto mb-4">
                    <User className="text-white text-3xl" />
                  </div>
                  <h3 className="text-xl font-bold text-charcoal" data-testid="text-user-name">
                    {t.userName}
                  </h3>
                  <p className="text-silver-gray" data-testid="text-user-type">
                    {t.userType}
                  </p>
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-silver-gray">{t.userIdLabel}</span>
                    <span className="font-mono text-charcoal" data-testid="text-user-id">
                      {userId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-silver-gray">{t.joinDateLabel}</span>
                    <span className="text-charcoal" data-testid="text-join-date">
                      {user?.joinDate ? new Date(user.joinDate).toLocaleDateString() : "2024-01-15"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-silver-gray">{t.postsCountLabel}</span>
                    <span className="text-charcoal" data-testid="text-posts-count">
                      {user?.postsCount || "0"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-silver-gray">{t.soldCountLabel}</span>
                    <span className="text-green-600 font-semibold" data-testid="text-sold-count">
                      {user?.soldCount || "0"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Agents */}
            <Card className="shadow-lg mt-6">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-charcoal mb-4">{t.contactTitle}</h3>
                <Alert className="border-blue-200 bg-blue-50">
                  <Phone className="w-4 h-4 text-blue-600" />
                  <AlertDescription>
                    <div>
                      <h4 className="font-semibold text-blue-800 mb-2">{t.agentContactTitle}</h4>
                      <p className="text-blue-700 mb-2">
                        {t.agentContactText} <span className="font-semibold">+249-123-456-789</span>
                      </p>
                      <p className="text-blue-700 text-sm">
                        {t.agentContactNote}
                      </p>
                    </div>
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>

          {/* User Posts */}
          <div className="lg:col-span-3">
            <Card className="shadow-lg">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-charcoal mb-6" data-testid="text-my-posts-title">
                  {t.myPostsTitle}
                </h3>
                
                {userPosts.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-silver-gray text-lg" data-testid="text-no-posts">
                      {currentLang === "ar" ? "لم تقم بإنشاء أي إعلانات بعد" : "You haven't created any posts yet"}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6" data-testid="grid-user-posts">
                    {userPosts.map((post) => (
                      <CarCard
                        key={post.id}
                        car={post}
                        currentLang={currentLang}
                        onMarkAsSold={handleMarkAsSold}
                        onViewDetails={(id) => console.log("View details:", id)}
                        showActions={true}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
