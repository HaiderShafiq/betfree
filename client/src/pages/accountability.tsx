import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { User, Mail, Trash2, RotateCcw, Info, CheckCircle, Clock } from "lucide-react";

const partnerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  relationship: z.string().min(1, "Relationship is required"),
});

type PartnerForm = z.infer<typeof partnerSchema>;

export default function AccountabilityPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<PartnerForm>({
    resolver: zodResolver(partnerSchema),
    defaultValues: {
      name: "",
      email: "",
      relationship: "",
    },
  });

  const { data: partnersData, isLoading } = useQuery({
    queryKey: ["/api/accountability-partners"],
  });

  const addPartnerMutation = useMutation({
    mutationFn: async (data: PartnerForm) => {
      const response = await apiRequest("POST", "/api/accountability-partners", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/accountability-partners"] });
      form.reset();
      toast({ title: "Accountability partner invited successfully!" });
    },
    onError: () => {
      toast({ title: "Failed to invite partner", variant: "destructive" });
    },
  });

  const removePartnerMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/accountability-partners/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/accountability-partners"] });
      toast({ title: "Accountability partner removed" });
    },
    onError: () => {
      toast({ title: "Failed to remove partner", variant: "destructive" });
    },
  });

  const onSubmit = (data: PartnerForm) => {
    addPartnerMutation.mutate(data);
  };

  const partners = partnersData?.partners || [];

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Accountability Partners</h1>
        <p className="text-gray-600">Build your support network with trusted friends and family</p>
      </div>

      {/* Add Partner Form */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Invite an Accountability Partner</h3>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="partner-name">Partner's Name</Label>
                <Input
                  id="partner-name"
                  data-testid="input-partner-name"
                  {...form.register("name")}
                  placeholder="e.g., John Smith"
                />
                {form.formState.errors.name && (
                  <p className="text-sm text-red-600 mt-1">{form.formState.errors.name.message}</p>
                )}
              </div>
              
              <div>
                <Label htmlFor="partner-email">Partner's Email</Label>
                <Input
                  id="partner-email"
                  type="email"
                  data-testid="input-partner-email"
                  {...form.register("email")}
                  placeholder="e.g., john@example.com"
                />
                {form.formState.errors.email && (
                  <p className="text-sm text-red-600 mt-1">{form.formState.errors.email.message}</p>
                )}
              </div>
            </div>
            
            <div>
              <Label htmlFor="partner-relationship">Relationship</Label>
              <Select
                value={form.watch("relationship")}
                onValueChange={(value) => form.setValue("relationship", value)}
              >
                <SelectTrigger data-testid="select-partner-relationship">
                  <SelectValue placeholder="Select relationship" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="family">Family Member</SelectItem>
                  <SelectItem value="friend">Friend</SelectItem>
                  <SelectItem value="spouse">Spouse/Partner</SelectItem>
                  <SelectItem value="therapist">Therapist/Counselor</SelectItem>
                  <SelectItem value="sponsor">Sponsor</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.relationship && (
                <p className="text-sm text-red-600 mt-1">{form.formState.errors.relationship.message}</p>
              )}
            </div>
            
            <Button
              type="submit"
              data-testid="button-invite-partner"
              className="w-full md:w-auto bg-primary-500 hover:bg-primary-600"
              disabled={addPartnerMutation.isPending}
            >
              {addPartnerMutation.isPending ? "Sending Invitation..." : "Send Invitation"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="bg-blue-50 border-blue-200 mb-6">
        <CardContent className="p-6">
          <div className="flex items-start">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
              <Info className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h4 className="text-lg font-semibold text-blue-900 mb-2">How It Works</h4>
              <ul className="text-blue-800 space-y-2 text-sm">
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                  Your accountability partner will receive an email when you log an urge
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                  They can provide immediate support and encouragement
                </li>
                <li className="flex items-start">
                  <CheckCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                  Your personal data remains private - they only know you need support
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Current Partners */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Accountability Partners</h3>
          
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="animate-pulse p-4 bg-gray-100 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-gray-200 rounded-full mr-4"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : partners.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-gray-400" />
              </div>
              <h4 className="text-lg font-medium text-gray-900 mb-2">No accountability partners yet</h4>
              <p className="text-gray-600">Add someone you trust to support you on your recovery journey</p>
            </div>
          ) : (
            <div className="space-y-3">
              {partners.map((partner: any) => (
                <div key={partner.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg" data-testid={`partner-${partner.id}`}>
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                      <User className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{partner.name}</h4>
                      <p className="text-sm text-gray-600 capitalize">
                        {partner.relationship} • {partner.email}
                      </p>
                      <p className={`text-xs mt-1 flex items-center ${
                        partner.status === 'active' ? 'text-green-600' : 'text-yellow-600'
                      }`}>
                        {partner.status === 'active' ? (
                          <>
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Active partner
                          </>
                        ) : (
                          <>
                            <Clock className="w-3 h-3 mr-1" />
                            Invitation pending
                          </>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {partner.status === 'pending' && (
                      <Button
                        variant="ghost"
                        size="icon"
                        data-testid={`button-resend-${partner.id}`}
                        className="p-2 text-gray-400 hover:text-primary-500 transition-colors"
                        title="Resend invitation"
                      >
                        <RotateCcw className="w-5 h-5" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      data-testid={`button-contact-${partner.id}`}
                      className="p-2 text-gray-400 hover:text-primary-500 transition-colors"
                      title="Contact partner"
                    >
                      <Mail className="w-5 h-5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        if (window.confirm(`Are you sure you want to remove ${partner.name} as an accountability partner?`)) {
                          removePartnerMutation.mutate(partner.id);
                        }
                      }}
                      data-testid={`button-remove-${partner.id}`}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                      disabled={removePartnerMutation.isPending}
                      title="Remove partner"
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
