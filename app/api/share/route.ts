import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

// App Router API: export named HTTP method handlers
export async function POST(req: NextRequest) {
  try {
    const { to, subject, html } = await req.json();
    if (!Array.isArray(to) || to.length === 0 || !html) {
      return NextResponse.json(
        { error: "Missing to[] or html" },
        { status: 400 }
      );
    }

    const { error } = await resend.emails.send({
      from: "onboarding@resend.dev",
      to,
      subject: subject || "Meeting Summary",
      html,
    });

    if (error) {
      console.error("Resend error", error);
      return NextResponse.json(
        { error: "Failed to send email" },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.log("error on share", e);
    return NextResponse.json({ error: "Failed to share" }, { status: 500 });
  }
}
