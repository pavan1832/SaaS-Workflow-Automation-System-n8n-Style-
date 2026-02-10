import { useTriggerWebhook } from "@/hooks/use-dashboard";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, type WebhookPayload } from "@shared/routes";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { PlayCircle, Loader2, Code, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Simulator() {
  const { toast } = useToast();
  const { mutate, isPending } = useTriggerWebhook();

  const form = useForm<WebhookPayload>({
    resolver: zodResolver(api.webhooks.trigger.input),
    defaultValues: {
      name: "",
      email: "",
      company: "",
      deal_value: 1000,
      region: "NA",
      message: "",
    },
  });

  const onSubmit = (data: WebhookPayload) => {
    mutate(data, {
      onSuccess: (res) => {
        toast({
          title: "Webhook Triggered!",
          description: `Request #${res.requestId} accepted. Check dashboard for processing status.`,
        });
        form.reset();
      },
      onError: (err) => {
        toast({
          title: "Simulation Failed",
          description: err.message,
          variant: "destructive",
        });
      }
    });
  };

  const fillRandom = () => {
    const firstNames = ["Alice", "Bob", "Charlie", "Diana", "Evan"];
    const lastNames = ["Smith", "Jones", "Chen", "Patel", "Wu"];
    const companies = ["TechCorp", "Innovate Inc", "Global Soft", "Future Systems"];
    const regions = ["NA", "EMEA", "APAC"] as const;

    const first = firstNames[Math.floor(Math.random() * firstNames.length)];
    const last = lastNames[Math.floor(Math.random() * lastNames.length)];
    const company = companies[Math.floor(Math.random() * companies.length)];
    const region = regions[Math.floor(Math.random() * regions.length)];

    form.setValue("name", `${first} ${last}`);
    form.setValue("email", `${first.toLowerCase()}.${last.toLowerCase()}@${company.toLowerCase().replace(' ', '')}.com`);
    form.setValue("company", company);
    form.setValue("deal_value", Math.floor(Math.random() * 50000) + 5000);
    form.setValue("region", region);
    form.setValue("message", "Interested in enterprise plan.");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold font-display">Webhook Simulator</h1>
        <p className="text-lg text-muted-foreground">
          Manually trigger an incoming request to test the automation workflow.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* The Form */}
        <Card className="lg:col-span-2 p-6 shadow-lg border-primary/20 bg-card">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                <Code className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-lg">Payload Configurator</h3>
            </div>
            <Button variant="outline" size="sm" onClick={fillRandom} type="button">
              Auto-Fill Random
            </Button>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label>Contact Name</Label>
                <Input {...form.register("name")} placeholder="Jane Doe" />
                {form.formState.errors.name && (
                  <p className="text-xs text-red-500">{form.formState.errors.name.message}</p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label>Email Address</Label>
                <Input {...form.register("email")} placeholder="jane@company.com" />
                {form.formState.errors.email && (
                  <p className="text-xs text-red-500">{form.formState.errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Company</Label>
                <Input {...form.register("company")} placeholder="Acme Inc." />
              </div>

              <div className="space-y-2">
                <Label>Region</Label>
                <Select 
                  onValueChange={(val) => form.setValue("region", val as any)} 
                  defaultValue={form.getValues("region")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select region" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NA">North America (NA)</SelectItem>
                    <SelectItem value="EMEA">Europe & Middle East (EMEA)</SelectItem>
                    <SelectItem value="APAC">Asia Pacific (APAC)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Estimated Deal Value ($)</Label>
                <Input 
                  type="number" 
                  {...form.register("deal_value", { valueAsNumber: true })} 
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Message / Notes</Label>
              <Textarea 
                {...form.register("message")} 
                placeholder="Additional context from the form submission..." 
                className="h-24"
              />
            </div>

            <div className="pt-4">
              <Button 
                type="submit" 
                className="w-full h-12 text-lg font-semibold shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all"
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Processing Request...
                  </>
                ) : (
                  <>
                    <PlayCircle className="mr-2 h-5 w-5" />
                    Trigger Webhook Event
                  </>
                )}
              </Button>
            </div>
          </form>
        </Card>

        {/* Info Panel */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-xl">
            <h4 className="font-semibold mb-3">How it works</h4>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0">1</div>
                <p className="text-sm text-muted-foreground">Simulator POSTs JSON payload to <code className="text-xs bg-muted px-1 rounded">/api/webhooks/incoming</code></p>
              </div>
              <div className="flex gap-3">
                <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0">2</div>
                <p className="text-sm text-muted-foreground">Backend validates data and creates a <strong>Request</strong> record.</p>
              </div>
              <div className="flex gap-3">
                <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0">3</div>
                <p className="text-sm text-muted-foreground"><strong>Audit Log</strong> tracks validation step success/failure.</p>
              </div>
              <div className="flex gap-3">
                <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0">4</div>
                <p className="text-sm text-muted-foreground">System assigns owner based on Region and creates <strong>CRM Lead</strong>.</p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-gradient-to-br from-primary to-blue-700 text-primary-foreground">
            <h4 className="font-bold text-lg mb-2">Pro Tip</h4>
            <p className="text-sm opacity-90 mb-4">
              Try changing the region to see different sales reps assigned automatically.
            </p>
            <div className="text-xs font-mono bg-black/20 p-2 rounded">
              NA → Sarah (Senior)<br/>
              EMEA → James<br/>
              APAC → Chen
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
