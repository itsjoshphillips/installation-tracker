"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapView } from "@/components/map/map-view";
import { VerificationTimeline } from "@/components/verifications/verification-timeline";
import { getPhotoThumbnailUrl } from "@/utils/photos";
import { format } from "date-fns";
import { ArrowLeft, Calendar, MapPin, User, Package } from "lucide-react";
import Link from "next/link";
import type { Project, Verification, Profile } from "@/types/database";

interface ProjectDetailClientProps {
  project: Project & {
    installer: Profile;
    verifications: Verification[];
  };
}

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive"> = {
  active: "default",
  inactive: "secondary",
  decommissioned: "destructive",
};

export function ProjectDetailClient({ project }: ProjectDetailClientProps) {
  return (
    <div className="p-6 max-w-6xl">
      <Link
        href="/projects"
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft size={16} />
        Back to projects
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold">{project.name}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {project.community_name}, {project.region && `${project.region}, `}
            {project.country}
          </p>
        </div>
        <Badge variant={STATUS_VARIANT[project.status] ?? "secondary"} className="text-sm">
          {project.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Package size={16} className="text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground">Product Type</p>
                    <p className="font-medium">{project.product_type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar size={16} className="text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground">Installed</p>
                    <p className="font-medium">
                      {format(new Date(project.installed_date), "d MMMM yyyy")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <User size={16} className="text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground">Installed By</p>
                    <p className="font-medium">
                      {project.installer?.full_name || project.installer?.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MapPin size={16} className="text-muted-foreground" />
                  <div>
                    <p className="text-muted-foreground">Coordinates</p>
                    <p className="font-medium">
                      {project.lat.toFixed(4)}, {project.lng.toFixed(4)}
                    </p>
                  </div>
                </div>
              </div>
              {project.description && (
                <p className="text-sm text-muted-foreground mt-4">
                  {project.description}
                </p>
              )}
            </CardContent>
          </Card>

          {project.photos.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Installation Photos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3">
                  {project.photos.map((photo, i) => (
                    <a
                      key={i}
                      href={photo}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src={getPhotoThumbnailUrl(photo, 400)}
                        alt={`Installation photo ${i + 1}`}
                        className="w-full h-40 object-cover rounded-md hover:opacity-80 transition-opacity"
                      />
                    </a>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Verification Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <VerificationTimeline verifications={project.verifications} />
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="h-[300px]">
            <CardContent className="h-full p-0 rounded-lg overflow-hidden">
              <MapView
                projects={[project]}
                selectedPosition={null}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
