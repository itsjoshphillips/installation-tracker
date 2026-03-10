import imageCompression from "browser-image-compression";
import { createClient } from "@/lib/supabase/client";

const COMPRESSION_OPTIONS = {
  maxSizeMB: 0.5,
  maxWidthOrHeight: 1920,
  useWebWorker: true,
};

export async function compressAndUpload(
  file: File,
  bucket: "project-photos" | "verification-photos",
  path: string
): Promise<string> {
  const compressed = await imageCompression(file, COMPRESSION_OPTIONS);

  const supabase = createClient();
  const fileName = `${path}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;

  const { error } = await supabase.storage
    .from(bucket)
    .upload(fileName, compressed, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(`Failed to upload photo: ${error.message}`);
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(fileName);

  return publicUrl;
}

export async function uploadMultiplePhotos(
  files: File[],
  bucket: "project-photos" | "verification-photos",
  path: string
): Promise<string[]> {
  const results = await Promise.all(
    files.map((file) => compressAndUpload(file, bucket, path))
  );
  return results;
}

export function getPhotoThumbnailUrl(url: string, width = 200): string {
  // Supabase Storage image transforms
  if (url.includes("supabase")) {
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}width=${width}&height=${width}&resize=cover`;
  }
  return url;
}
