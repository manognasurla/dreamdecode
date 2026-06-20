import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

export const Route = createFileRoute("/app/settings")({
  head: () => ({ meta: [{ title: "Settings — DreamDecode AI" }] }),
  component: Settings,
});

function Settings() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your account and preferences.</p>
      </div>

      <Section title="Appearance">
        <Row label="Dark mode" desc="Use the dark dream theme">
          <Switch defaultChecked />
        </Row>
        <Row label="Reduce motion" desc="Disable animations">
          <Switch />
        </Row>
      </Section>

      <Section title="Notifications">
        <Row label="Daily reflection reminder" desc="A gentle nudge to log your dream"><Switch defaultChecked /></Row>
        <Row label="Weekly insights email" desc="Get your weekly AI summary"><Switch defaultChecked /></Row>
        <Row label="New pattern detected" desc="Alert when AI spots a new pattern"><Switch /></Row>
      </Section>

      <Section title="Privacy">
        <Row label="Anonymous research" desc="Help improve AI with anonymized dreams"><Switch /></Row>
        <Row label="End-to-end encryption" desc="Encrypted dream content"><Switch defaultChecked disabled /></Row>
      </Section>

      <Section title="Data">
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" className="border-border/60" onClick={() => toast.success("Export started")}>Export my data</Button>
          <Button variant="outline" className="border-destructive/40 text-destructive hover:bg-destructive/10">Delete account</Button>
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="glass card-shadow border-border/40 p-6">
      <h2 className="text-base font-semibold">{title}</h2>
      <div className="mt-4 space-y-4">{children}</div>
    </Card>
  );
}

function Row({ label, desc, children }: { label: string; desc: string; children: React.ReactNode }) {
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <Label className="text-sm">{label}</Label>
          <p className="text-xs text-muted-foreground">{desc}</p>
        </div>
        {children}
      </div>
      <Separator className="last:hidden" />
    </>
  );
}
