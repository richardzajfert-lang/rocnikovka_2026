import { Button } from "@/components/ui/button";
import type { PhotoUpload } from "./use-photo-uploads";

interface UploadListProps {
  label: string;
  uploads: readonly PhotoUpload[];
  onRetry: (upload: PhotoUpload) => void;
  onRemove: (key: number) => void;
}

/** Files being uploaded with their progress, and failed ones that can be repeated. */
export function UploadList({ label, uploads, onRetry, onRemove }: UploadListProps) {
  if (uploads.length === 0) return null;
  return (
    <ul aria-label={label} className="space-y-4">
      {uploads.map((upload) => (
        <li key={upload.key} className="rounded-card border border-line px-5 py-4">
          <p className="font-semibold break-words">{upload.file.name}</p>
          {upload.problem ? (
            <>
              <p role="alert" className="mt-1">
                <span aria-hidden="true">× </span>
                {upload.problem}
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <Button variant="secondary" onClick={() => onRetry(upload)}>
                  Zkusit znovu
                </Button>
                <Button variant="secondary" onClick={() => onRemove(upload.key)}>
                  Vynechat
                </Button>
              </div>
            </>
          ) : (
            <>
              <progress
                aria-label={`Nahrávání ${upload.file.name}`}
                max={100}
                value={upload.progress ?? 0}
                className="upload-progress mt-3 block h-1.5 w-full"
              />
              <p className="mt-1.5 text-small text-muted">
                {upload.progress === null ? "Čeká" : "Nahráváme…"}
              </p>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
