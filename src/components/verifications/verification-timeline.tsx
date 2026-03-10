"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MILESTONE_LABELS, CONDITION_RATINGS } from "@/utils/milestones";
import { getPhotoThumbnailUrl } from "@/utils/photos";
import { format, isPast } from "date-fns";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Camera,
  Flag,
} from "lucide-react";
import { VerificationForm } from "./verification-form";
import type { Verification } from "@/types/database";

interface VerificationTimelineProps {
  verifications: Verification[];
}

const STATUS_CONFIG = {
  pending: { icon: Clock, color: "text-muted-foreground", label: "Pending" },
  submitted: { icon: Camera, color: "text-blue-600", label: "Submitted" },
  approved: { icon: CheckCircle2, color: "text-green-600", label: "Approved" },
  flagged: { icon: Flag, color: "text-destructive", label: "Flagged" },
} as const;

export function VerificationTimeline({
  verifications,
}: VerificationTimelineProps) {
  const [activeVerification, setActiveVerification] =
    useState<Verification | null>(null);

  const sorted = [...verifications].sort((a, b) => {
    const order = { "6mo": 0, "12mo": 1, "3yr": 2 };
    return order[a.milestone] - order[b.milestone];
  });

  return (
    <>
      <div className="space-y-4">
        {sorted.map((v) => {
          const config = STATUS_CONFIG[v.status];
          const isOverdue = v.status === "pending" && isPast(new Date(v.due_date));
          const Icon = isOverdue ? AlertTriangle : config.icon;
          const ratingLabel = v.condition_rating
            ? CONDITION_RATINGS.find((r) => r.value === v.condition_rating)?.label
            : null;

          return (
            <div
              key={v.id}
              className="flex gap-4 p-4 rounded-lg border bg-card"
            >
              <div
                className={`mt-0.5 ${isOverdue ? "text-destructive" : config.color}`}
              >
                <Icon size={20} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-medium text-sm">
                    {MILESTONE_LABELS[v.milestone]} Verification
                  </h4>
                  <Badge
                    variant={
                      v.status === "approved"
                        ? "default"
                        : v.status === "flagged" || isOverdue
                          ? "destructive"
                          : "secondary"
                    }
                  >
                    {isOverdue ? "Overdue" : config.label}
                  </Badge>
                </div>

                <p className="text-xs text-muted-foreground mt-0.5">
                  Due: {format(new Date(v.due_date), "d MMM yyyy")}
                </p>

                {v.status === "submitted" || v.status === "approved" ? (
                  <div className="mt-2 space-y-2">
                    {v.submitted_at && (
                      <p className="text-xs text-muted-foreground">
                        Submitted{" "}
                        {format(new Date(v.submitted_at), "d MMM yyyy")}
                      </p>
                    )}
                    {ratingLabel && (
                      <p className="text-sm">
                        Condition: <span className="font-medium">{ratingLabel}</span>
                      </p>
                    )}
                    {v.notes && (
                      <p className="text-sm text-muted-foreground">{v.notes}</p>
                    )}
                    {v.photos.length > 0 && (
                      <div className="flex gap-2 mt-2">
                        {v.photos.map((photo, i) => (
                          <a
                            key={i}
                            href={photo}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <img
                              src={getPhotoThumbnailUrl(photo)}
                              alt={`Verification photo ${i + 1}`}
                              className="w-16 h-16 object-cover rounded-md hover:opacity-80 transition-opacity"
                            />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-2"
                    onClick={() => setActiveVerification(v)}
                  >
                    <Camera size={14} className="mr-1.5" />
                    Submit Verification
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {activeVerification && (
        <VerificationForm
          verification={activeVerification}
          open={!!activeVerification}
          onOpenChange={(open) => {
            if (!open) setActiveVerification(null);
          }}
        />
      )}
    </>
  );
}
