"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, PhoneOff } from "lucide-react";
import { v4 as uuidv4 } from "uuid";

type Message = { role: "user" | "agent"; text: string };
type CallStatus = "idle" | "connecting" | "active" | "ended";

const STAGE_LABELS: Record<string, string> = {
  intro: "Introduction",
  objection_handling: "Objection Handling",
  lead_qualification: "Lead Qualification",
  book_meeting: "Book Meeting",
};

export default function CallPage() {
  const [status, setStatus] = useState<CallStatus>("idle");
  const [recording, setRecording] = useState(false);
  const [stage, setStage] = useState("intro");
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string>("");

  // UUID must be generated after mount — any value during SSR causes hydration mismatch
  useEffect(() => { setSessionId(uuidv4()); }, []);

  const wsRef = useRef<WebSocket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const transcriptEndRef = useRef<HTMLDivElement>(null);
  // Track current audio so we can stop it before playing the next response
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  // Auto-scroll transcript
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const startCall = useCallback(async () => {
    setStatus("connecting");
    const ws = new WebSocket(`ws://localhost:8000/call/${sessionId}`);
    wsRef.current = ws;

    ws.onopen = () => setStatus("active");
    ws.onclose = () => setStatus("ended");

    ws.onmessage = async (event) => {
      if (event.data instanceof Blob) {
        // Stop any currently playing audio before starting the new response
        if (currentAudioRef.current) {
          currentAudioRef.current.pause();
          currentAudioRef.current = null;
        }
        const url = URL.createObjectURL(event.data);
        const audio = new Audio(url);
        currentAudioRef.current = audio;
        audio.play();
        return;
      }

      const msg = JSON.parse(event.data);

      if (msg.type === "transcript") {
        setMessages((prev) => [...prev, { role: "user", text: msg.text }]);
      } else if (msg.type === "agent_reply") {
        setMessages((prev) => [...prev, { role: "agent", text: msg.text }]);
        setStage(msg.stage);
      } else if (msg.type === "call_ended") {
        setStatus("ended");
      }
    };
  }, [sessionId]);

  const endCall = useCallback(() => {
    wsRef.current?.send(JSON.stringify({ action: "end_call" }));
    wsRef.current?.close();
    setStatus("ended");
  }, []);

  const startRecording = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
    audioChunksRef.current = [];

    recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
      wsRef.current?.send(blob);
    };

    recorder.start();
    mediaRecorderRef.current = recorder;
    setRecording(true);
  }, []);

  const stopRecording = useCallback(() => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Active Call</h2>
          <p className="text-zinc-400 text-sm mt-1">Session: {sessionId.slice(0, 8)}...</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={status === "active" ? "default" : "secondary"}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Badge>
          <Badge variant="outline">{STAGE_LABELS[stage] ?? stage}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Transcript */}
        <Card className="bg-zinc-900 border-zinc-800 col-span-2 h-96 overflow-y-auto">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-zinc-400">Live Transcript</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {messages.length === 0 && (
              <p className="text-zinc-600 text-sm">Transcript will appear here...</p>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-2 text-sm ${m.role === "agent" ? "justify-start" : "justify-end"}`}>
                <span className={`px-3 py-2 rounded-lg max-w-sm ${
                  m.role === "agent"
                    ? "bg-zinc-800 text-zinc-100"
                    : "bg-blue-600 text-white"
                }`}>
                  <span className="font-medium mr-1">{m.role === "agent" ? "Agent:" : "You:"}</span>
                  {m.text}
                </span>
              </div>
            ))}
            <div ref={transcriptEndRef} />
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 justify-center pt-2">
        {status === "idle" && (
          <Button onClick={startCall} className="bg-green-600 hover:bg-green-700 px-8">
            Start Call
          </Button>
        )}

        {status === "active" && (
          <>
            <Button
              onMouseDown={startRecording}
              onMouseUp={stopRecording}
              onTouchStart={startRecording}
              onTouchEnd={stopRecording}
              className={`px-8 ${recording ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700"}`}
            >
              {recording ? <><MicOff size={16} className="mr-2" /> Release to Send</> : <><Mic size={16} className="mr-2" /> Hold to Speak</>}
            </Button>
            <Button onClick={endCall} variant="destructive" className="px-6">
              <PhoneOff size={16} className="mr-2" /> End Call
            </Button>
          </>
        )}

        {status === "ended" && (
          <p className="text-zinc-400 text-sm">Call ended. View results in Call History.</p>
        )}
      </div>
    </div>
  );
}
