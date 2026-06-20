import { createFileRoute } from "@tanstack/react-router";
import { Download, FileText, Calendar, Sparkles, TrendingUp, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState } from "react";

export const Route = createFileRoute("/app/reports")({
  head: () => ({ meta: [{ title: "Reports — DreamDecode AI" }] }),
  component: Reports,
});

const reports = [
  { icon: Calendar, name: "Weekly Report", desc: "A snapshot of last week's dreams, emotions, and symbols." },
  { icon: FileText, name: "Monthly Report", desc: "Comprehensive monthly dream analysis with trend comparisons." },
];

function Reports() {
  const [generating, setGenerating] = useState<string | null>(null);

  const handleGenerate = async (reportName: string) => {
    const userStr = localStorage.getItem("user");
    if (!userStr) return;

    try {
      const user = JSON.parse(userStr);
      const email = user.email;

      setGenerating(reportName);
      toast.info(`Generating ${reportName}...`);

      const type = reportName.toLowerCase().includes("weekly") ? "weekly" : "monthly";

      const url = `http://127.0.0.1:5000/report/pdf?email=${encodeURIComponent(email)}&type=${type}`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Failed to generate PDF");
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", `dreamdecode-${type}-report.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);

      toast.success(`${reportName} downloaded successfully!`);
    } catch (error) {
      console.error(error);
      toast.error("Failed to generate report. Make sure you have logged dreams in this period.");
    } finally {
      setGenerating(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Reports</h1>
        <p className="mt-1 text-sm text-muted-foreground">Generate downloadable AI reports about your dream journey.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {reports.map((r) => (
          <Card key={r.name} className="glass card-shadow flex items-center justify-between gap-4 border-border/40 p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary">
                <r.icon className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold">{r.name}</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">{r.desc}</p>
              </div>
            </div>
            <Button
              onClick={() => handleGenerate(r.name)}
              disabled={generating !== null}
              variant="outline"
              size="sm"
              className="shrink-0 border-border/60"
            >
              {generating === r.name ? (
                <>
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> Generating...
                </>
              ) : (
                <>
                  <Download className="mr-1.5 h-4 w-4" /> Generate
                </>
              )}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
export default Reports;
