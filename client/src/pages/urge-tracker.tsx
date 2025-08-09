import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Plus, ChevronRight, AlertTriangle } from "lucide-react";
import Chart from "chart.js/auto";

const urgeSchema = z.object({
  date: z.string(),
  time: z.string(),
  intensity: z.number().min(1).max(10),
  trigger: z.string(),
  notes: z.string().optional(),
});

type UrgeForm = z.infer<typeof urgeSchema>;

export default function UrgeTrackerPage() {
  const [showForm, setShowForm] = useState(false);
  const [chartInstance, setChartInstance] = useState<Chart | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<UrgeForm>({
    resolver: zodResolver(urgeSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 5),
      intensity: 1,
      trigger: "",
      notes: "",
    },
  });

  const { data: urgesData, isLoading } = useQuery({
    queryKey: ["/api/urges"],
  });

  const { data: chartData } = useQuery({
    queryKey: ["/api/urges/last30days"],
  });

  const saveUrgeMutation = useMutation({
    mutationFn: async (data: UrgeForm) => {
      const response = await apiRequest("POST", "/api/urges", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/urges"] });
      queryClient.invalidateQueries({ queryKey: ["/api/urges/last30days"] });
      form.reset({
        date: new Date().toISOString().split('T')[0],
        time: new Date().toTimeString().slice(0, 5),
        intensity: 1,
        trigger: "",
        notes: "",
      });
      setShowForm(false);
      toast({ title: "Urge logged successfully" });
    },
    onError: () => {
      toast({ title: "Failed to log urge", variant: "destructive" });
    },
  });

  const relapseMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/relapse");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({ title: "Your progress has been reset. You can start again today." });
    },
    onError: () => {
      toast({ title: "Failed to record relapse", variant: "destructive" });
    },
  });

  const onSubmit = (data: UrgeForm) => {
    saveUrgeMutation.mutate(data);
  };

  // Initialize chart
  useEffect(() => {
    if (chartData?.urges && !chartInstance) {
      const canvas = document.getElementById('urgeChart') as HTMLCanvasElement;
      if (canvas) {
        // Clear any existing chart
        if (chartInstance) {
          chartInstance.destroy();
        }

        // Process data for chart
        const urges = chartData.urges;
        const last30Days = Array.from({ length: 30 }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - (29 - i));
          return date.toISOString().split('T')[0];
        });

        const urgeCounts = last30Days.map(date => {
          return urges.filter((urge: any) => urge.date === date).length;
        });

        const labels = last30Days.map(date => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));

        const newChart = new Chart(canvas, {
          type: 'line',
          data: {
            labels,
            datasets: [{
              label: 'Daily Urges',
              data: urgeCounts,
              borderColor: 'rgb(75, 192, 192)',
              backgroundColor: 'rgba(75, 192, 192, 0.2)',
              tension: 0.1,
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  stepSize: 1,
                }
              }
            }
          }
        });

        setChartInstance(newChart);
      }
    }

    return () => {
      if (chartInstance) {
        chartInstance.destroy();
      }
    };
  }, [chartData]);

  const urges = urgesData?.urges || [];

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Urge Tracker</h1>
        <p className="text-gray-600">Track your urges to identify patterns and triggers</p>
      </div>

      {/* Quick Log Urge Button */}
      <div className="mb-6">
        <Button
          onClick={() => setShowForm(!showForm)}
          data-testid="button-log-urge"
          className="w-full md:w-auto bg-red-500 hover:bg-red-600 flex items-center justify-center"
        >
          <Plus className="w-5 h-5 mr-2" />
          Log an Urge
        </Button>
      </div>

      {/* Urge Logging Form */}
      {showForm && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Log Your Urge</h3>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="urge-date">Date</Label>
                  <Input
                    id="urge-date"
                    type="date"
                    data-testid="input-urge-date"
                    {...form.register("date")}
                  />
                  {form.formState.errors.date && (
                    <p className="text-sm text-red-600 mt-1">{form.formState.errors.date.message}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="urge-time">Time</Label>
                  <Input
                    id="urge-time"
                    type="time"
                    data-testid="input-urge-time"
                    {...form.register("time")}
                  />
                  {form.formState.errors.time && (
                    <p className="text-sm text-red-600 mt-1">{form.formState.errors.time.message}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="urge-intensity">Intensity (1-10)</Label>
                  <Select
                    value={form.watch("intensity")?.toString()}
                    onValueChange={(value) => form.setValue("intensity", parseInt(value))}
                  >
                    <SelectTrigger data-testid="select-urge-intensity">
                      <SelectValue placeholder="Select intensity" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 10 }, (_, i) => i + 1).map(num => (
                        <SelectItem key={num} value={num.toString()}>
                          {num} - {num <= 3 ? 'Mild' : num <= 6 ? 'Moderate' : num <= 8 ? 'Strong' : 'Intense'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.intensity && (
                    <p className="text-sm text-red-600 mt-1">{form.formState.errors.intensity.message}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="urge-trigger">Trigger</Label>
                  <Select
                    value={form.watch("trigger")}
                    onValueChange={(value) => form.setValue("trigger", value)}
                  >
                    <SelectTrigger data-testid="select-urge-trigger">
                      <SelectValue placeholder="Select trigger" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="boredom">Boredom</SelectItem>
                      <SelectItem value="stress">Stress</SelectItem>
                      <SelectItem value="friends">Friends/Social</SelectItem>
                      <SelectItem value="financial">Financial pressure</SelectItem>
                      <SelectItem value="depression">Depression</SelectItem>
                      <SelectItem value="anger">Anger</SelectItem>
                      <SelectItem value="celebration">Celebration</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.trigger && (
                    <p className="text-sm text-red-600 mt-1">{form.formState.errors.trigger.message}</p>
                  )}
                </div>
              </div>
              
              <div>
                <Label htmlFor="urge-notes">Additional Notes</Label>
                <Textarea
                  id="urge-notes"
                  data-testid="textarea-urge-notes"
                  {...form.register("notes")}
                  placeholder="Describe what happened, how you felt, what helped..."
                  rows={3}
                />
              </div>
              
              <div className="flex space-x-3">
                <Button
                  type="submit"
                  data-testid="button-save-urge"
                  className="bg-primary-500 hover:bg-primary-600 flex-1"
                  disabled={saveUrgeMutation.isPending}
                >
                  {saveUrgeMutation.isPending ? "Saving..." : "Save Urge"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                  data-testid="button-cancel-urge"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Charts Section */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Last 30 Days Overview</h3>
          <div className="h-64 mb-4">
            <canvas id="urgeChart" data-testid="chart-urges"></canvas>
          </div>
        </CardContent>
      </Card>

      {/* Urge History */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Urges</h3>
          
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse p-3 bg-gray-100 rounded-lg">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : urges.length === 0 ? (
            <div className="text-center py-8">
              <AlertTriangle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">No urges logged yet</h4>
              <p className="text-gray-600">When you log your first urge, it will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {urges.slice(0, 10).map((urge: any) => {
                const intensityColor = urge.intensity <= 3 ? 'yellow' : urge.intensity <= 6 ? 'orange' : 'red';
                return (
                  <div key={urge.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" data-testid={`urge-${urge.id}`}>
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-2">
                          <div className={`w-3 h-3 bg-${intensityColor}-500 rounded-full`}></div>
                          <span className="text-sm font-medium">Intensity: {urge.intensity}</span>
                        </div>
                        <span className="text-sm text-gray-500">•</span>
                        <span className="text-sm text-gray-600 capitalize">{urge.trigger} trigger</span>
                      </div>
                      <div className="mt-1 text-xs text-gray-500">
                        {new Date(`${urge.date}T${urge.time}`).toLocaleString()}
                      </div>
                      {urge.notes && (
                        <div className="mt-1 text-sm text-gray-600">{urge.notes}</div>
                      )}
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </div>
                );
              })}
            </div>
          )}

          {/* Relapse Option */}
          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-3">If you experienced a relapse, it's okay. Recovery is a journey.</p>
              <Button
                onClick={() => {
                  if (window.confirm("Are you sure you want to report a relapse? This will reset your counter and increment your relapse count.")) {
                    relapseMutation.mutate();
                  }
                }}
                data-testid="button-report-relapse"
                variant="outline"
                className="border-gray-500 text-gray-700 hover:bg-gray-50"
                disabled={relapseMutation.isPending}
              >
                {relapseMutation.isPending ? "Reporting..." : "Report Relapse"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
