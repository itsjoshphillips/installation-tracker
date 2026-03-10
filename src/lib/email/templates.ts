import { MILESTONE_LABELS } from "@/utils/milestones";
import type { VerificationMilestone } from "@/types/database";

interface ReminderEmailProps {
  projectName: string;
  communityName: string;
  country: string;
  milestone: VerificationMilestone;
  dueDate: string;
  projectUrl: string;
}

export function buildReminderEmail({
  projectName,
  communityName,
  country,
  milestone,
  dueDate,
  projectUrl,
}: ReminderEmailProps) {
  const milestoneLabel = MILESTONE_LABELS[milestone];

  return {
    subject: `Verification Due: ${milestoneLabel} check for ${projectName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto;">
        <h2 style="color: #1a1a1a;">Verification Reminder</h2>
        <p>The <strong>${milestoneLabel}</strong> verification for the following installation is due:</p>
        <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
          <p style="margin: 0 0 8px;"><strong>${projectName}</strong></p>
          <p style="margin: 0; color: #666;">${communityName}, ${country}</p>
          <p style="margin: 8px 0 0; color: #666;">Due: ${dueDate}</p>
        </div>
        <p>Please visit the project to submit photos and a condition report:</p>
        <a href="${projectUrl}" style="display: inline-block; background: #1a1a1a; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin: 8px 0;">
          Submit Verification
        </a>
        <p style="color: #999; font-size: 12px; margin-top: 24px;">
          Chimneys for Africa | Installation Tracker
        </p>
      </div>
    `,
  };
}
