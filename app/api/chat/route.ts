import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const configuredBase = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
    const base = configuredBase.endsWith("/") ? configuredBase.slice(0, -1) : configuredBase;
    const model = process.env.OLLAMA_MODEL || "llama3.2";
    const response = await fetch(`${base}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages, stream: false }),
    });
    if (!response.ok) {
      return NextResponse.json(
        { error: `Ollama returned ${response.status}. Check the model server and URL.` },
        { status: 502 },
      );
    }
    const data = await response.json();
    return NextResponse.json({ message: data.message?.content || "" });
  } catch {
    return NextResponse.json(
      { error: "Could not connect to Ollama. Check OLLAMA_BASE_URL and that the model server is running." },
      { status: 502 },
    );
  }
}
