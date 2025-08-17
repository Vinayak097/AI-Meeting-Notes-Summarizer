import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { transcript, prompt } = await req.json();

    if (!transcript || !prompt) {
      return NextResponse.json(
        { error: "transcript is missing" },
        { status: 500 }
      );
    }

    const system = `You are an assistant...`;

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

    return NextResponse.json({
      summary: completion.choices[0]?.message?.content || "",
    });
  } catch (err) {
    console.log(err);
    return NextResponse.json({ error: "Failed to summarize" }, { status: 500 });
  }
}
