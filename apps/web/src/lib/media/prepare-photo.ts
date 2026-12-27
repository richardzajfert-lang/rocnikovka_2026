import { MAX_IMAGE_BYTES } from "@marketplace/shared";

/** Longer side of a stored photo in pixels. */
const MAX_SIDE = 2400;
// The first one is nearly always enough; the others are for very detailed photos.
const QUALITIES = [0.85, 0.7, 0.5];

/** Problem with one photo whose message is meant for the seller. */
export class PhotoError extends Error {}

/** Size with the same proportions whose longer side is at most `max`. Never enlarges. */
export function fitInside(width: number, height: number, max: number) {
  const scale = Math.min(1, max / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/**
 * Redraws a photo in the browser as a smaller JPEG. Only the picture itself is drawn, so hidden
 * data such as the GPS position never leave the seller's device. Runs only in a browser.
 */
export async function preparePhoto(file: Blob): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    // Phones store some photos lying on their side with a note how to turn them.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new PhotoError("Tento soubor nejde otevřít jako obrázek. Použijte JPEG, PNG nebo WebP.");
  }
  try {
    const { width, height } = fitInside(bitmap.width, bitmap.height, MAX_SIDE);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas is not available");
    // JPEG has no transparency, it would turn black.
    context.fillStyle = "white";
    context.fillRect(0, 0, width, height);
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, width, height);
    for (const quality of QUALITIES) {
      const photo = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/jpeg", quality);
      });
      if (!photo) throw new Error("Photo not encoded");
      if (photo.size <= MAX_IMAGE_BYTES) return photo;
    }
  } finally {
    bitmap.close();
  }
  throw new PhotoError("Obrázek je i po zmenšení příliš velký. Zkuste prosím jiný.");
}

/** Sends a photo to the one-time address. `fetch` cannot report the progress of an upload. */
export function uploadPhoto(
  url: string,
  photo: Blob,
  onProgress: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.setRequestHeader("content-type", photo.type);
    // Every photo has its own address and never changes.
    request.setRequestHeader("cache-control", "max-age=31536000");
    request.upload.onprogress = ({ loaded, total }) => {
      if (total > 0) onProgress(Math.round((loaded / total) * 100));
    };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) resolve();
      else reject(new Error(`Photo not uploaded: ${request.status}`));
    };
    request.onerror = () => reject(new Error("Photo not uploaded"));
    request.send(photo);
  });
}
