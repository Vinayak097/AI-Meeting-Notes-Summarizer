import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: NextRequest, res: NextResponse) {
  try {
    const { transcript, prompt } = await req.json();
    if (!transcript || !prompt) {
      return NextResponse.json(
        { error: "transcript is missing" },
        { status: 500 }
      );
    }

    const system = `You are an assistant that writes clean, structured meeting summaries.
- Follow the user's custom instruction precisely.
- Prefer bullet points, clear headings, and an Action Items section when relevant.
- Be concise and faithful to the transcript; do not invent facts.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: system },
        {
          role: "user",
          content: `INSTRUCTION:\n${prompt}\n\nTRANSCRIPT:\n${transcript}`,
        },
      ],
      temperature: 0.3,
    });

    const text = completion.choices?.[0]?.message?.content || "";
    return NextResponse.json({ summary: text });
  } catch (err) {
    console.error("Summarize error", err);
    return NextResponse.json({ error: "Failed to summarize" }, { status: 500 });
  }
}
