import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { ProjectDetailClient } from "./project-detail-client";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: project } = await supabase
    .from("projects")
    .select("*, installer:profiles!installed_by(*), verifications(*)")
    .eq("id", id)
    .single();

  if (!project) {
    notFound();
  }

  return <ProjectDetailClient project={project} />;
}
