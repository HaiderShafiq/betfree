import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { authService } from "@/lib/auth";
import { 
  Lock, 
  Download, 
  ChevronRight, 
  Phone, 
  Globe, 
  MessageCircle, 
  AlertTriangle,
  CheckCircle
} from "lucide-react";

const profileSchema = z.object({
  motivationMessage: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function SettingsPage() {
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: userData, isLoading } = useQuery({
    queryKey: ["/api/auth/me"],
  });

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      motivationMessage: userData?.user?.motivationMessage || "",
    },
  });

  // Update form when user data loads
  useState(() => {
    if (userData?.user?.motivationMessage) {
      form.setValue("motivationMessage", userData.user.motivationMessage);
    }
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileForm) => {
      const response = await apiRequest("PATCH", "/api/user", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({ title: "Profile updated successfully!" });
    },
    onError: () => {
      toast({ title: "Failed to update profile", variant: "destructive" });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/user");
    },
    onSuccess: () => {
      toast({ title: "Account deleted successfully" });
      window.location.reload(); // Force refresh to show login page
    },
    onError: () => {
      toast({ title: "Failed to delete account", variant: "destructive" });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      queryClient.clear();
      window.location.reload();
    },
  });

  const onSubmit = (data: ProfileForm) => {
    updateProfileMutation.mutate(data);
  };

  const handleDeleteAccount = () => {
    setShowDeleteConfirmation(false);
    deleteAccountMutation.mutate();
  };

  const user = userData?.user;

  if (isLoading) {
    return (
      <div className="p-4 md:p-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Settings</h1>
        <p className="text-gray-600">Manage your account and preferences</p>
      </div>

      {/* Profile Settings */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile Information</h3>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="user-email">Email Address</Label>
              <Input
                id="user-email"
                type="email"
                data-testid="input-user-email"
                value={user?.email || ""}
                disabled
                className="bg-gray-50"
              />
              <p className="text-sm text-gray-500 mt-1">Email cannot be changed</p>
            </div>
            
            <div>
              <Label htmlFor="motivation-message-settings">Your Personal Motivation</Label>
              <Textarea
                id="motivation-message-settings"
                data-testid="textarea-motivation-settings"
                {...form.register("motivationMessage")}
                placeholder="What motivates you to stay gambling-free?"
                rows={3}
              />
            </div>
            
            <Button
              type="submit"
              data-testid="button-update-profile"
              className="bg-primary-500 hover:bg-primary-600"
              disabled={updateProfileMutation.isPending}
            >
              {updateProfileMutation.isPending ? "Updating..." : "Update Profile"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Recovery Settings */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recovery Journey</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-semibold text-gray-900">Start Date</h4>
                <p className="text-sm text-gray-600" data-testid="text-start-date">
                  {user?.startDate ? new Date(user.startDate).toLocaleDateString() : 'Not set'}
                </p>
              </div>
              <Button variant="ghost" size="sm" className="text-primary-500 hover:text-primary-600">
                Edit
              </Button>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-semibold text-gray-900">Total Relapses</h4>
                <p className="text-sm text-gray-600" data-testid="text-relapses">
                  {user?.relapses || 0}
                </p>
              </div>
              <span className="text-green-500 font-medium text-sm">
                {(user?.relapses || 0) === 0 ? "Strong!" : "Keep going!"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Privacy & Security */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Privacy & Security</h3>
          <div className="space-y-3">
            <button
              data-testid="button-change-password"
              className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Lock className="w-5 h-5 text-gray-400 mr-3" />
                  <span className="font-medium">Change Password</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </button>
            
            <button
              data-testid="button-export-data"
              className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Download className="w-5 h-5 text-gray-400 mr-3" />
                  <span className="font-medium">Export My Data</span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </button>

            <button
              onClick={() => logoutMutation.mutate()}
              data-testid="button-logout"
              disabled={logoutMutation.isPending}
              className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <ChevronRight className="w-5 h-5 text-gray-400 mr-3" />
                  <span className="font-medium">
                    {logoutMutation.isPending ? "Logging out..." : "Logout"}
                  </span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Support Resources */}
      <Card className="bg-blue-50 border-blue-200 mb-6">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">Support Resources</h3>
          <div className="space-y-3">
            <div className="flex items-center">
              <Phone className="w-5 h-5 text-blue-600 mr-3" />
              <span className="text-blue-800">
                National Problem Gambling Helpline: <strong>1-800-522-4700</strong>
              </span>
            </div>
            <div className="flex items-center">
              <Globe className="w-5 h-5 text-blue-600 mr-3" />
              <span className="text-blue-800">
                Find local meetings at <strong>gamblersanonymous.org</strong>
              </span>
            </div>
            <div className="flex items-center">
              <MessageCircle className="w-5 h-5 text-blue-600 mr-3" />
              <span className="text-blue-800">
                24/7 Crisis Text Line: Text <strong>HOME</strong> to 741741
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="bg-red-50 border-red-200">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-red-900 mb-4">Danger Zone</h3>
          <div>
            <h4 className="font-medium text-red-800 mb-2">Delete Account</h4>
            <p className="text-sm text-red-700 mb-4">
              Permanently delete your account and all associated data. This action cannot be undone.
            </p>
            <Button
              onClick={() => setShowDeleteConfirmation(true)}
              data-testid="button-delete-account"
              variant="destructive"
              className="bg-red-500 hover:bg-red-600"
            >
              Delete Account
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8 text-red-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Account</h3>
                <p className="text-gray-600">
                  Are you sure you want to delete your account? This will permanently remove all your data, 
                  including your recovery progress, urge logs, and accountability partners.
                </p>
              </div>
              <div className="flex space-x-3">
                <Button
                  onClick={handleDeleteAccount}
                  data-testid="button-confirm-delete"
                  variant="destructive"
                  className="flex-1 bg-red-500 hover:bg-red-600"
                  disabled={deleteAccountMutation.isPending}
                >
                  {deleteAccountMutation.isPending ? "Deleting..." : "Yes, Delete Account"}
                </Button>
                <Button
                  onClick={() => setShowDeleteConfirmation(false)}
                  data-testid="button-cancel-delete"
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
