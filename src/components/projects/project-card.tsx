"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { getPhotoThumbnailUrl } from "@/utils/photos";
import type { Project, Verification } from "@/types/database";

interface ProjectCardProps {
  project: Project & { verifications: Verification[] };
}

function getVerificationSummary(verifications: Verification[]) {
  const approved = verifications.filter((v) => v.status === "approved").length;
  const pending = verifications.filter((v) => v.status === "pending").length;
  const flagged = verifications.filter((v) => v.status === "flagged").length;
  const overdue = verifications.filter(
    (v) => v.status === "pending" && new Date(v.due_date) < new Date()
  ).length;
  return { approved, pending, flagged, overdue, total: verifications.length };
}

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive"> = {
  active: "default",
  inactive: "secondary",
  decommissioned: "destructive",
};

export function ProjectCard({ project }: ProjectCardProps) {
  const summary = getVerificationSummary(project.verifications);
  const thumbnail = project.photos[0]
    ? getPhotoThumbnailUrl(project.photos[0])
    : null;

  return (
    <Link href={`/projects/${project.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="flex gap-4 p-4">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={project.name}
              className="w-20 h-20 rounded-md object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-20 h-20 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
              <MapPin size={24} className="text-muted-foreground" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-sm truncate">{project.name}</h3>
              <Badge variant={STATUS_VARIANT[project.status] ?? "secondary"} className="flex-shrink-0">
                {project.status}
              </Badge>
            </div>

            <p className="text-xs text-muted-foreground mt-0.5">
              {project.community_name}, {project.country}
            </p>

            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
              <Calendar size={12} />
              <span>Installed {format(new Date(project.installed_date), "d MMM yyyy")}</span>
            </div>

            <div className="flex items-center gap-3 mt-2">
              {summary.approved > 0 && (
                <span className="flex items-center gap-1 text-xs text-green-600">
                  <CheckCircle2 size={12} />
                  {summary.approved} verified
                </span>
              )}
              {summary.overdue > 0 && (
                <span className="flex items-center gap-1 text-xs text-destructive">
                  <AlertTriangle size={12} />
                  {summary.overdue} overdue
                </span>
              )}
              {summary.pending > 0 && summary.overdue === 0 && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock size={12} />
                  {summary.pending} pending
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
