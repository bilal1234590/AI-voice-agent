"use client";

import { Fragment, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type CallSession = {
  session_id: string;
  status: string;
  language: string;
  started_at: string;
  duration_seconds: number;
  final_stage: string;
  stages_completed: string[];
  lead_data: Record<string, string>;
  transcript: string;
};

const STATUS_COLORS: Record<string, string> = {
  completed: "default",
  handed_off: "secondary",
  active: "outline",
};

const STAGE_LABELS: Record<string, string> = {
  intro: "Intro",
  objection_handling: "Objection Handling",
  lead_qualification: "Lead Qualification",
  book_meeting: "Book Meeting",
};

export default function HistoryPage() {
  const [sessions, setSessions] = useState<CallSession[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:8000/sessions")
      .then((r) => r.json())
      .then((data) => { setSessions(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h2 className="text-2xl font-semibold">Call History</h2>

      <Card className="bg-zinc-900 border-zinc-800">
        <CardContent className="p-0">
          {loading ? (
            <p className="text-zinc-500 text-sm p-6">Loading...</p>
          ) : sessions.length === 0 ? (
            <p className="text-zinc-500 text-sm p-6">No calls recorded yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-800">
                  <TableHead className="text-zinc-400">Session ID</TableHead>
                  <TableHead className="text-zinc-400">Status</TableHead>
                  <TableHead className="text-zinc-400">Language</TableHead>
                  <TableHead className="text-zinc-400">Final Stage</TableHead>
                  <TableHead className="text-zinc-400">Duration</TableHead>
                  <TableHead className="text-zinc-400">Started</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sessions.map((s) => (
                  <Fragment key={s.session_id}>
                    <TableRow
                      className="border-zinc-800 cursor-pointer hover:bg-zinc-800/50"
                      onClick={() => setExpanded(expanded === s.session_id ? null : s.session_id)}
                    >
                      <TableCell className="font-mono text-xs text-zinc-300">{s.session_id.slice(0, 8)}...</TableCell>
                      <TableCell>
                        <Badge variant={STATUS_COLORS[s.status] as "default" | "secondary" | "outline" ?? "outline"}>
                          {s.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-zinc-300 uppercase text-xs">{s.language}</TableCell>
                      <TableCell className="text-zinc-300 text-xs">{STAGE_LABELS[s.final_stage] ?? s.final_stage}</TableCell>
                      <TableCell className="text-zinc-300 text-xs">{Math.round(s.duration_seconds)}s</TableCell>
                      <TableCell className="text-zinc-300 text-xs">{new Date(s.started_at).toLocaleString()}</TableCell>
                    </TableRow>

                    {expanded === s.session_id && (
                      <TableRow key={`${s.session_id}-expanded`} className="border-zinc-800 bg-zinc-800/30">
                        <TableCell colSpan={6} className="p-4 space-y-3">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs text-zinc-500 mb-1">Lead Data</p>
                              {Object.keys(s.lead_data).length === 0 ? (
                                <p className="text-zinc-600 text-xs">None collected</p>
                              ) : (
                                Object.entries(s.lead_data).map(([k, v]) => (
                                  <p key={k} className="text-xs text-zinc-300"><span className="text-zinc-500">{k}:</span> {v}</p>
                                ))
                              )}
                            </div>
                            <div>
                              <p className="text-xs text-zinc-500 mb-1">Stages Completed</p>
                              <div className="flex flex-wrap gap-1">
                                {s.stages_completed.map((st) => (
                                  <Badge key={st} variant="outline" className="text-xs">{STAGE_LABELS[st] ?? st}</Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                          <div>
                            <p className="text-xs text-zinc-500 mb-1">Transcript</p>
                            <pre className="text-xs text-zinc-300 whitespace-pre-wrap bg-zinc-900 rounded p-3 max-h-48 overflow-y-auto">{s.transcript}</pre>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
