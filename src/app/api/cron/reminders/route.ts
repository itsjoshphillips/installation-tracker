import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { buildReminderEmail } from "@/lib/email/templates";
import { format } from "date-fns";
import type { VerificationMilestone } from "@/types/database";

function getResendClient() {
  const key = process.env.RESEND_API_KEY;
  if (!key || key === "placeholder") {
    return null;
  }
  return new Resend(key);
}

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Use service role to bypass RLS
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // Find pending verifications that are due within 7 days or overdue,
  // where we haven't sent a reminder in the last 7 days
  const sevenDaysFromNow = new Date();
  sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const { data: verifications, error: fetchError } = await supabase
    .from("verifications")
    .select("*, project:projects(*, installer:profiles!installed_by(*))")
    .eq("status", "pending")
    .lte("due_date", sevenDaysFromNow.toISOString().split("T")[0])
    .or(
      `reminder_sent_at.is.null,reminder_sent_at.lt.${sevenDaysAgo.toISOString()}`
    );

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  if (!verifications || verifications.length === 0) {
    return NextResponse.json({ sent: 0 });
  }

  const resend = getResendClient();
  if (!resend) {
    return NextResponse.json({ error: "Resend API key not configured" }, { status: 500 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tracker.clearai.com.au";
  let sent = 0;
  const errors: string[] = [];

  for (const v of verifications) {
    const project = v.project as any;
    if (!project?.installer?.email) continue;

    const email = buildReminderEmail({
      projectName: project.name,
      communityName: project.community_name,
      country: project.country,
      milestone: v.milestone as VerificationMilestone,
      dueDate: format(new Date(v.due_date), "d MMMM yyyy"),
      projectUrl: `${appUrl}/projects/${v.project_id}`,
    });

    try {
      await resend.emails.send({
        from: "Chimneys for Africa <tracker@clearai.com.au>",
        to: project.installer.email,
        subject: email.subject,
        html: email.html,
      });

      await supabase
        .from("verifications")
        .update({ reminder_sent_at: new Date().toISOString() })
        .eq("id", v.id);

      sent++;
    } catch (err) {
      errors.push(
        `Failed to send to ${project.installer.email}: ${err instanceof Error ? err.message : "unknown"}`
      );
    }
  }

  return NextResponse.json({ sent, total: verifications.length, errors });
}
