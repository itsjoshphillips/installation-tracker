"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapView } from "@/components/map/map-view";
import { createClient } from "@/lib/supabase/client";
import { uploadMultiplePhotos } from "@/utils/photos";
import { COUNTRIES } from "@/utils/milestones";
import { Loader2, Upload, X } from "lucide-react";
import type { Country } from "@/types/database";

export function ProjectForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [position, setPosition] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    product_type: "",
    country: "" as Country | "",
    region: "",
    community_name: "",
    installed_date: new Date().toISOString().split("T")[0],
  });

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setPosition({ lat, lng });
  }, []);

  function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) {
      setPhotos((prev) => [...prev, ...Array.from(e.target.files!)]);
    }
  }

  function removePhoto(index: number) {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!position) {
      setError("Please click the map to set the installation location.");
      return;
    }

    if (!formData.country) {
      setError("Please select a country.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) throw new Error("Not authenticated");

      // Upload photos first
      let photoUrls: string[] = [];
      if (photos.length > 0) {
        photoUrls = await uploadMultiplePhotos(
          photos,
          "project-photos",
          `temp-${Date.now()}`
        );
      }

      // Create project (verifications auto-created by DB trigger)
      const { data: project, error: insertError } = await supabase
        .from("projects")
        .insert({
          name: formData.name,
          description: formData.description || null,
          product_type: formData.product_type,
          lat: position.lat,
          lng: position.lng,
          country: formData.country,
          region: formData.region || null,
          community_name: formData.community_name,
          installed_by: user.id,
          installed_date: formData.installed_date,
          status: "active",
          photos: photoUrls,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      router.push(`/projects/${project.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create project");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Project Name *</Label>
              <Input
                id="name"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="e.g., Kisumu Water Filter Station"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="product_type">Product Type *</Label>
              <Input
                id="product_type"
                required
                value={formData.product_type}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    product_type: e.target.value,
                  }))
                }
                placeholder="e.g., Solar Panel, Water Filter, Cook Stove"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Brief description of the installation"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="country">Country *</Label>
                <Select
                  value={formData.country}
                  onValueChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      country: (value ?? "") as Country | "",
                    }))
                  }
                >
                  <SelectTrigger id="country">
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="region">Region</Label>
                <Input
                  id="region"
                  value={formData.region}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, region: e.target.value }))
                  }
                  placeholder="e.g., Nyanza Province"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="community">Community Name *</Label>
              <Input
                id="community"
                required
                value={formData.community_name}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    community_name: e.target.value,
                  }))
                }
                placeholder="e.g., Kibera"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="installed_date">Installation Date *</Label>
              <Input
                id="installed_date"
                type="date"
                required
                value={formData.installed_date}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    installed_date: e.target.value,
                  }))
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Installation Photos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <label className="flex items-center justify-center gap-2 border-2 border-dashed rounded-lg p-6 cursor-pointer hover:border-primary transition-colors">
                <Upload size={20} />
                <span className="text-sm">Click to add photos</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handlePhotoSelect}
                />
              </label>

              {photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {photos.map((photo, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={URL.createObjectURL(photo)}
                        alt={`Photo ${index + 1}`}
                        className="w-full h-24 object-cover rounded-md"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute top-1 right-1 bg-destructive text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating project...
            </>
          ) : (
            "Create Installation Project"
          )}
        </Button>
      </div>

      <Card className="h-[600px] lg:h-auto">
        <CardHeader>
          <CardTitle>
            Installation Location *
            {position && (
              <span className="text-sm font-normal text-muted-foreground ml-2">
                ({position.lat.toFixed(4)}, {position.lng.toFixed(4)})
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="h-[calc(100%-4rem)]">
          <div className="h-full rounded-lg overflow-hidden">
            <MapView
              projects={[]}
              onMapClick={handleMapClick}
              interactive
              selectedPosition={position}
            />
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
