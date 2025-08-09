import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, Heart, BarChart3, Users, Lightbulb } from "lucide-react";
import { Link } from "wouter";
import motivationData from "@/data/motivation.json";

export default function HomePage() {
  const { data: userData, isLoading } = useQuery({
    queryKey: ["/api/auth/me"],
  });

  const user = userData?.user;
  const todaysTip = motivationData.dailyTips[new Date().getDate() % motivationData.dailyTips.length];

  if (isLoading) {
    return (
      <div className="p-4 md:p-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-48 bg-gray-200 rounded-2xl"></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Welcome back!</h1>
            <p className="text-gray-600" data-testid="text-user-email">{user?.email}</p>
          </div>
          {/* Emergency SOS Button */}
          <Link href="/urge-tracker">
            <Button
              variant="destructive"
              data-testid="button-emergency-sos"
              className="bg-red-500 hover:bg-red-600 flex items-center"
            >
              <AlertTriangle className="w-5 h-5 mr-2" />
              I'm Having an Urge
            </Button>
          </Link>
        </div>
      </div>

      {/* Days Counter Card */}
      <Card className="bg-gradient-to-r from-primary-500 to-primary-600 text-white mb-6 shadow-lg">
        <CardContent className="p-6 md:p-8">
          <div className="text-center">
            <h2 className="text-lg md:text-xl font-medium mb-2">Days Gamble-Free</h2>
            <div className="text-5xl md:text-7xl font-bold mb-2" data-testid="text-days-counter">
              {user?.daysSinceStart || 0}
            </div>
            <p className="text-primary-100">Keep going strong! 💪</p>
            <div className="mt-4 text-sm text-primary-100">
              <span data-testid="text-start-date">
                Since {user?.startDate ? new Date(user.startDate).toLocaleDateString() : 'today'}
              </span>{" "}
              •{" "}
              <span data-testid="text-relapses">{user?.relapses || 0} relapses</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Link href="/urge-tracker" data-testid="card-log-urge">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="text-center">
                <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <AlertTriangle className="w-6 h-6 text-red-500" />
                </div>
                <span className="text-sm font-medium text-gray-900">Log Urge</span>
              </div>
            </CardContent>
          </Card>
        </Link>
        
        <Link href="/motivation" data-testid="card-motivation">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="text-center">
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Heart className="w-6 h-6 text-blue-500" />
                </div>
                <span className="text-sm font-medium text-gray-900">Motivation</span>
              </div>
            </CardContent>
          </Card>
        </Link>
        
        <Link href="/accountability" data-testid="card-support">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="text-center">
                <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <Users className="w-6 h-6 text-green-500" />
                </div>
                <span className="text-sm font-medium text-gray-900">Support</span>
              </div>
            </CardContent>
          </Card>
        </Link>
        
        <Link href="/urge-tracker" data-testid="card-progress">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="text-center">
                <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center mx-auto mb-2">
                  <BarChart3 className="w-6 h-6 text-purple-500" />
                </div>
                <span className="text-sm font-medium text-gray-900">Progress</span>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Daily Motivation Tip */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start">
            <div className="w-12 h-12 bg-yellow-50 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
              <Lightbulb className="w-6 h-6 text-yellow-500" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Today's Motivation</h3>
              <p className="text-gray-700 leading-relaxed" data-testid="text-daily-tip">
                {todaysTip}
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Tip #{(new Date().getDate() % motivationData.dailyTips.length) + 1} of {motivationData.dailyTips.length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Motivation Message */}
      <Card className="bg-primary-50 border-primary-100">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Your Personal Why</h3>
          <p className="text-gray-700 leading-relaxed" data-testid="text-motivation-message">
            {user?.motivationMessage || "Add your personal motivation in Settings to keep yourself inspired."}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
