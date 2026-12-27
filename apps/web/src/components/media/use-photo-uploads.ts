import { useRef, useState } from "react";
import { PhotoError, preparePhoto, uploadPhoto } from "@/lib/media/prepare-photo";

export interface PhotoUpload {
  key: number;
  file: File;
  /** Null while the photo waits for its turn. */
  progress: number | null;
  /** The upload failed and can be repeated. */
  problem?: string;
}

const FAILED = "Soubor se nepodařilo nahrát.";

interface UploadActions {
  /** Asks the server for a one-time address. */
  createTarget: () => Promise<{ problem?: string; path?: string; url?: string }>;
  /** Tells the server to use the uploaded file. */
  attach: (path: string) => Promise<{ problem?: string }>;
}

/**
 * Uploads photos one after another, so they keep the order in which they were chosen. A finished
 * photo leaves the list, because the page then shows the photo itself.
 */
export function usePhotoUploads({ createTarget, attach }: UploadActions) {
  const [uploads, setUploads] = useState<PhotoUpload[]>([]);
  const queue = useRef(Promise.resolve());
  const nextKey = useRef(0);

  function update(key: number, change: Partial<PhotoUpload>) {
    setUploads((current) =>
      current.map((item) => (item.key === key ? { ...item, ...change } : item)),
    );
  }

  function remove(key: number) {
    setUploads((current) => current.filter((item) => item.key !== key));
  }

  async function upload(key: number, file: File) {
    try {
      update(key, { progress: 0 });
      const photo = await preparePhoto(file);
      const target = await createTarget();
      if (!target.url || !target.path) throw new PhotoError(target.problem ?? FAILED);
      await uploadPhoto(target.url, photo, (progress) => update(key, { progress }));
      const { problem } = await attach(target.path);
      if (problem) throw new PhotoError(problem);
      remove(key);
    } catch (error) {
      if (!(error instanceof PhotoError)) console.error(error);
      update(key, { problem: error instanceof PhotoError ? error.message : FAILED });
    }
  }

  function enqueue(key: number, file: File) {
    queue.current = queue.current.then(() => upload(key, file));
  }

  function add(files: readonly File[]) {
    const added = files.map((file) => ({ key: nextKey.current++, file, progress: null }));
    setUploads((current) => [...current, ...added]);
    for (const { key, file } of added) enqueue(key, file);
  }

  function retry({ key, file }: PhotoUpload) {
    update(key, { progress: null, problem: undefined });
    enqueue(key, file);
  }

  return { uploads, add, retry, remove };
}
