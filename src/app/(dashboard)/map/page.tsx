import { createClient } from "@/lib/supabase/server";
import { MapPageClient } from "./map-page-client";

export default async function MapPage() {
  const supabase = await createClient();

  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  return <MapPageClient projects={projects ?? []} />;
}
