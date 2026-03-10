"use client";

import { MapView } from "@/components/map/map-view";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useState, useMemo } from "react";
import { COUNTRIES } from "@/utils/milestones";
import type { Project } from "@/types/database";

interface MapPageClientProps {
  projects: Project[];
}

export function MapPageClient({ projects }: MapPageClientProps) {
  const [countryFilter, setCountryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (countryFilter !== "all" && p.country !== countryFilter) return false;
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      return true;
    });
  }, [projects, countryFilter, statusFilter]);

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold">Installation Map</h2>
          <Badge variant="secondary">{filtered.length} projects</Badge>
        </div>

        <div className="flex items-center gap-3">
          <Select value={countryFilter} onValueChange={(v) => setCountryFilter(v ?? "all")}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Country" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Countries</SelectItem>
              {COUNTRIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v ?? "all")}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="decommissioned">Decommissioned</SelectItem>
            </SelectContent>
          </Select>

          <Link href="/projects/new">
            <Button size="sm">
              <Plus size={16} className="mr-1.5" />
              Add Project
            </Button>
          </Link>
        </div>
      </div>

      <div className="flex-1">
        <MapView projects={filtered} />
      </div>
    </div>
  );
}
