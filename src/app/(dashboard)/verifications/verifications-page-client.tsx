"use client";

import { useState, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MILESTONE_LABELS, CONDITION_RATINGS } from "@/utils/milestones";
import { format, isPast } from "date-fns";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Camera,
  Flag,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { VerificationForm } from "@/components/verifications/verification-form";
import type { Verification, Project } from "@/types/database";

interface VerificationsPageClientProps {
  verifications: (Verification & { project: Project })[];
}

export function VerificationsPageClient({
  verifications,
}: VerificationsPageClientProps) {
  const [milestoneFilter, setMilestoneFilter] = useState<string>("all");
  const [activeVerification, setActiveVerification] =
    useState<Verification | null>(null);

  const grouped = useMemo(() => {
    const filtered =
      milestoneFilter === "all"
        ? verifications
        : verifications.filter((v) => v.milestone === milestoneFilter);

    const overdue = filtered.filter(
      (v) => v.status === "pending" && isPast(new Date(v.due_date))
    );
    const pending = filtered.filter(
      (v) => v.status === "pending" && !isPast(new Date(v.due_date))
    );
    const submitted = filtered.filter((v) => v.status === "submitted");
    const approved = filtered.filter((v) => v.status === "approved");
    const flagged = filtered.filter((v) => v.status === "flagged");

    return { overdue, pending, submitted, approved, flagged };
  }, [verifications, milestoneFilter]);

  function renderVerificationRow(v: Verification & { project: Project }) {
    const isOverdue = v.status === "pending" && isPast(new Date(v.due_date));

    return (
      <Card key={v.id}>
        <CardContent className="flex items-center justify-between p-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Link
                href={`/projects/${v.project_id}`}
                className="font-medium text-sm hover:underline truncate"
              >
                {v.project.name}
              </Link>
              <Badge variant="secondary" className="text-xs flex-shrink-0">
                {MILESTONE_LABELS[v.milestone]}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {v.project.community_name}, {v.project.country}
            </p>
            <p
              className={`text-xs mt-1 ${isOverdue ? "text-destructive font-medium" : "text-muted-foreground"}`}
            >
              Due: {format(new Date(v.due_date), "d MMM yyyy")}
              {v.submitted_at &&
                ` | Submitted: ${format(new Date(v.submitted_at), "d MMM yyyy")}`}
            </p>
            {v.condition_rating && (
              <p className="text-xs text-muted-foreground mt-0.5">
                Rating:{" "}
                {CONDITION_RATINGS.find((r) => r.value === v.condition_rating)
                  ?.label ?? v.condition_rating}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {v.status === "pending" && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setActiveVerification(v)}
              >
                <Camera size={14} className="mr-1.5" />
                Submit
              </Button>
            )}
            <Link href={`/projects/${v.project_id}`}>
              <Button size="sm" variant="ghost">
                <ExternalLink size={14} />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold">Verifications</h2>
          {grouped.overdue.length > 0 && (
            <Badge variant="destructive">
              {grouped.overdue.length} overdue
            </Badge>
          )}
        </div>

        <Select value={milestoneFilter} onValueChange={(v) => setMilestoneFilter(v ?? "all")}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Milestone" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Milestones</SelectItem>
            {Object.entries(MILESTONE_LABELS).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="overdue">
        <TabsList>
          <TabsTrigger value="overdue" className="gap-1.5">
            <AlertTriangle size={14} />
            Overdue ({grouped.overdue.length})
          </TabsTrigger>
          <TabsTrigger value="pending" className="gap-1.5">
            <Clock size={14} />
            Upcoming ({grouped.pending.length})
          </TabsTrigger>
          <TabsTrigger value="submitted" className="gap-1.5">
            <Camera size={14} />
            Submitted ({grouped.submitted.length})
          </TabsTrigger>
          <TabsTrigger value="approved" className="gap-1.5">
            <CheckCircle2 size={14} />
            Approved ({grouped.approved.length})
          </TabsTrigger>
          {grouped.flagged.length > 0 && (
            <TabsTrigger value="flagged" className="gap-1.5">
              <Flag size={14} />
              Flagged ({grouped.flagged.length})
            </TabsTrigger>
          )}
        </TabsList>

        {Object.entries(grouped).map(([key, items]) => (
          <TabsContent key={key} value={key} className="space-y-2 mt-4">
            {items.length > 0 ? (
              items.map(renderVerificationRow)
            ) : (
              <p className="text-sm text-muted-foreground py-8 text-center">
                No {key} verifications.
              </p>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {activeVerification && (
        <VerificationForm
          verification={activeVerification}
          open={!!activeVerification}
          onOpenChange={(open) => {
            if (!open) setActiveVerification(null);
          }}
        />
      )}
    </div>
  );
}
