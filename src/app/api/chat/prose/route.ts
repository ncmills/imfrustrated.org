import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { handleProseGet, handleProsePost } from "@/lib/imf-chat/prose-api";
import { supabaseStore } from "@/lib/imf-chat/store";

// IFDO unit 3: the mini's prose path (IFDO-AI-VIA-MINI-KEY). Both verbs need the review secret header.
export const dynamic = "force-dynamic";

function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function GET(request: Request) {
  if (!supabase) return NextResponse.json({ error: "chat_paused" }, { status: 503 });
  try {
    const out = await handleProseGet(
      { body: null, ip: clientIp(request), header: (n) => request.headers.get(n) },
      supabaseStore(supabase),
      process.env,
    );
    return NextResponse.json(out.body, { status: out.status });
  } catch {
    console.error("[imf-chat] prose_get_error");
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!supabase) return NextResponse.json({ error: "chat_paused" }, { status: 503 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  try {
    const out = await handleProsePost(
      { body, ip: clientIp(request), header: (n) => request.headers.get(n) },
      supabaseStore(supabase),
      process.env,
    );
    return NextResponse.json(out.body, { status: out.status });
  } catch {
    console.error("[imf-chat] prose_post_error");
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
