"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type CallSession = {
  session_id: string;
  status: string;
  language: string;
  duration_seconds: number;
  final_stage: string;
  stages_completed: string[];
};

const STAGE_LABELS: Record<string, string> = {
  intro: "Intro",
  objection_handling: "Objection Handling",
  lead_qualification: "Lead Qualification",
  book_meeting: "Book Meeting",
};

export default function AnalyticsPage() {
  const [sessions, setSessions] = useState<CallSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:8000/sessions")
      .then((r) => r.json())
      .then((data) => { setSessions(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-zinc-500 text-sm">Loading...</p>;

  const total = sessions.length;
  const avgDuration = total > 0
    ? Math.round(sessions.reduce((acc, s) => acc + s.duration_seconds, 0) / total)
    : 0;
  const handoffs = sessions.filter((s) => s.status === "handed_off").length;
  const completed = sessions.filter((s) => s.status === "completed").length;

  // Count how many calls reached each stage
  const stageCounts: Record<string, number> = {};
  sessions.forEach((s) => {
    s.stages_completed.forEach((st) => {
      stageCounts[st] = (stageCounts[st] ?? 0) + 1;
    });
  });

  // Language breakdown
  const langCounts: Record<string, number> = {};
  sessions.forEach((s) => {
    langCounts[s.language] = (langCounts[s.language] ?? 0) + 1;
  });

  const statCards = [
    { label: "Total Calls", value: total },
    { label: "Avg Duration", value: `${avgDuration}s` },
    { label: "Completed", value: completed },
    { label: "Human Handoffs", value: handoffs },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h2 className="text-2xl font-semibold">Analytics</h2>

      {total === 0 ? (
        <p className="text-zinc-500 text-sm">No call data yet. Run a call to see analytics.</p>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {statCards.map(({ label, value }) => (
              <Card key={label} className="bg-zinc-900 border-zinc-800">
                <CardHeader className="pb-1 pt-4 px-4">
                  <CardTitle className="text-xs text-zinc-500 font-medium">{label}</CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <p className="text-2xl font-bold text-white">{value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Stage breakdown */}
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-sm text-zinc-400">Stage Reach Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(STAGE_LABELS).map(([key, label]) => {
                const count = stageCounts[key] ?? 0;
                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>{label}</span>
                      <span>{count} calls ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Language breakdown */}
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <CardTitle className="text-sm text-zinc-400">Language Split</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-3 flex-wrap">
              {Object.entries(langCounts).map(([lang, count]) => (
                <div key={lang} className="flex items-center gap-2 bg-zinc-800 rounded-lg px-4 py-2">
                  <span className="text-white font-medium uppercase text-sm">{lang}</span>
                  <Badge variant="secondary">{count}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
