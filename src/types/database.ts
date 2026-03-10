export type UserRole = "admin" | "field_partner";

export type ProjectStatus = "active" | "inactive" | "decommissioned";

export type VerificationMilestone = "6mo" | "12mo" | "3yr";

export type VerificationStatus = "pending" | "submitted" | "approved" | "flagged";

export type Country = "Kenya" | "Tanzania" | "Uganda" | "Rwanda" | "Ethiopia" | "Other";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  organization: string | null;
  country: Country | null;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  product_type: string;
  lat: number;
  lng: number;
  country: Country;
  region: string | null;
  community_name: string;
  installed_by: string;
  installed_date: string;
  status: ProjectStatus;
  photos: string[];
  created_at: string;
  updated_at: string;
  // Joined fields
  installer?: Profile;
  verifications?: Verification[];
}

export interface Verification {
  id: string;
  project_id: string;
  milestone: VerificationMilestone;
  status: VerificationStatus;
  submitted_by: string | null;
  submitted_at: string | null;
  photos: string[];
  notes: string | null;
  condition_rating: number | null;
  due_date: string;
  reminder_sent_at: string | null;
  created_at: string;
  updated_at: string;
  // Joined fields
  project?: Project;
  submitter?: Profile;
}

export interface ProjectFormData {
  name: string;
  description: string;
  product_type: string;
  lat: number;
  lng: number;
  country: Country;
  region: string;
  community_name: string;
  installed_date: string;
  photos: File[];
}

export interface VerificationFormData {
  photos: File[];
  notes: string;
  condition_rating: number;
}

// For insert operations (omit auto-generated fields)
export type ProjectInsert = {
  name: string;
  description?: string | null;
  product_type: string;
  lat: number;
  lng: number;
  country: string;
  region?: string | null;
  community_name: string;
  installed_by: string;
  installed_date: string;
  status: string;
  photos: string[];
};

export type VerificationUpdate = {
  status?: string;
  submitted_by?: string | null;
  submitted_at?: string | null;
  photos?: string[];
  notes?: string | null;
  condition_rating?: number | null;
  reminder_sent_at?: string | null;
};
