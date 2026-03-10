import { ProjectForm } from "@/components/projects/project-form";

export default function NewProjectPage() {
  return (
    <div className="p-6">
      <h2 className="text-lg font-semibold mb-6">New Installation Project</h2>
      <ProjectForm />
    </div>
  );
}
