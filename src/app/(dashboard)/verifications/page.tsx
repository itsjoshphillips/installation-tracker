import { createClient } from "@/lib/supabase/server";
import { VerificationsPageClient } from "./verifications-page-client";

export default async function VerificationsPage() {
  const supabase = await createClient();

  const { data: verifications } = await supabase
    .from("verifications")
    .select("*, project:projects(*)")
    .order("due_date", { ascending: true });

  return <VerificationsPageClient verifications={verifications ?? []} />;
}
