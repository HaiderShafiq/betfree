import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Info, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import motivationData from "@/data/motivation.json";

type FilterType = "quotes" | "facts" | "stories" | "favorites";

interface MotivationItem {
  id: string;
  type: string;
  content: string;
  author?: string;
  source?: string;
  title?: string;
}

export default function MotivationPage() {
  const [activeFilter, setActiveFilter] = useState<FilterType>("quotes");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: favoritesData } = useQuery({
    queryKey: ["/api/favorites"],
  });

  const addFavoriteMutation = useMutation({
    mutationFn: async (item: { contentId: string; contentType: string }) => {
      const response = await apiRequest("POST", "/api/favorites", item);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
      toast({ title: "Added to favorites!" });
    },
    onError: () => {
      toast({ title: "Failed to add favorite", variant: "destructive" });
    },
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: async (contentId: string) => {
      await apiRequest("DELETE", `/api/favorites/${contentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
      toast({ title: "Removed from favorites" });
    },
    onError: () => {
      toast({ title: "Failed to remove favorite", variant: "destructive" });
    },
  });

  const favorites = favoritesData?.favorites || [];
  const favoriteIds = new Set(favorites.map((f: any) => f.contentId));

  const toggleFavorite = (item: MotivationItem) => {
    if (favoriteIds.has(item.id)) {
      removeFavoriteMutation.mutate(item.id);
    } else {
      addFavoriteMutation.mutate({ contentId: item.id, contentType: item.type });
    }
  };

  const getFilteredContent = (): MotivationItem[] => {
    if (activeFilter === "favorites") {
      const allContent = [
        ...motivationData.quotes,
        ...motivationData.facts,
        ...motivationData.stories,
      ];
      return allContent.filter(item => favoriteIds.has(item.id));
    }
    return motivationData[activeFilter] || [];
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case "quote":
        return <MessageCircle className="w-4 h-4 text-blue-500" />;
      case "fact":
        return <Info className="w-4 h-4 text-green-500" />;
      case "story":
        return <BookOpen className="w-4 h-4 text-purple-500" />;
      default:
        return <MessageCircle className="w-4 h-4 text-blue-500" />;
    }
  };

  const getColorForType = (type: string) => {
    switch (type) {
      case "quote":
        return "blue";
      case "fact":
        return "green";
      case "story":
        return "purple";
      default:
        return "blue";
    }
  };

  const filteredContent = getFilteredContent();

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Motivation Library</h1>
        <p className="text-gray-600">Find inspiration and strength for your journey</p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6">
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {[
            { key: "quotes" as FilterType, label: "Quotes" },
            { key: "facts" as FilterType, label: "Facts" },
            { key: "stories" as FilterType, label: "Stories" },
            { key: "favorites" as FilterType, label: "Favorites" },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setActiveFilter(key)}
              data-testid={`filter-${key}`}
              className={`flex-1 py-2 px-4 font-medium rounded-md transition-colors ${
                activeFilter === key
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Content Cards */}
      <div className="space-y-4">
        {filteredContent.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Heart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {activeFilter === "favorites" ? "No favorites yet" : "No content available"}
              </h3>
              <p className="text-gray-600">
                {activeFilter === "favorites" 
                  ? "Start adding quotes, facts, and stories to your favorites"
                  : "Check back later for more content"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredContent.map((item) => {
            const color = getColorForType(item.type);
            const isFavorited = favoriteIds.has(item.id);
            
            return (
              <Card key={item.id} data-testid={`content-${item.id}`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-3">
                        <div className={`w-8 h-8 bg-${color}-50 rounded-lg flex items-center justify-center mr-3`}>
                          {getIconForType(item.type)}
                        </div>
                        <span className={`text-sm font-medium text-${color}-600 bg-${color}-50 px-3 py-1 rounded-full capitalize`}>
                          {item.type}
                        </span>
                      </div>
                      
                      {item.title && (
                        <h4 className="font-semibold text-gray-900 mb-2">{item.title}</h4>
                      )}
                      
                      <p className="text-gray-800 leading-relaxed mb-2">
                        {item.content}
                      </p>
                      
                      {(item.author || item.source) && (
                        <p className="text-sm text-gray-500">
                          — {item.author || item.source}
                        </p>
                      )}
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleFavorite(item)}
                      data-testid={`button-favorite-${item.id}`}
                      className="ml-4 p-2 text-gray-400 hover:text-red-500 transition-colors"
                      disabled={addFavoriteMutation.isPending || removeFavoriteMutation.isPending}
                    >
                      <Heart
                        className={`w-6 h-6 ${
                          isFavorited ? "fill-red-500 text-red-500" : ""
                        }`}
                      />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
