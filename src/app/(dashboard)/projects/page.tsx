import { createClient } from "@/lib/supabase/server";
import { ProjectCard } from "@/components/projects/project-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus } from "lucide-react";
import Link from "next/link";

export default async function ProjectsPage() {
  const supabase = await createClient();

  const { data: projects } = await supabase
    .from("projects")
    .select("*, verifications(*)")
    .order("created_at", { ascending: false });

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold">Projects</h2>
          <Badge variant="secondary">{projects?.length ?? 0}</Badge>
        </div>
        <Link href="/projects/new">
          <Button size="sm">
            <Plus size={16} className="mr-1.5" />
            Add Project
          </Button>
        </Link>
      </div>

      {projects && projects.length > 0 ? (
        <div className="space-y-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <p>No installations yet.</p>
          <Link href="/projects/new">
            <Button variant="outline" className="mt-3">
              <Plus size={16} className="mr-1.5" />
              Add your first project
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
