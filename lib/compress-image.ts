const SMALL_ENOUGH = 200 * 1024;
const MAX_DIMENSION = 2560;
const QUALITY = 0.82;

// SVGs are not pixels, and drawing an animation to a canvas keeps only one frame.
async function mustKeepOriginal(file: File) {
  if (!file.type.startsWith("image/") || /svg|gif|icon/.test(file.type)) return true;
  if (!/png|webp/.test(file.type)) return false;
  const head = new TextDecoder("latin1").decode(await file.slice(0, 65_536).arrayBuffer());
  return /acTL|ANIM/.test(head);
}

function encode(canvas: HTMLCanvasElement, type: string) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, QUALITY));
}

// Shrinks an image in the browser before upload, so its original size does not matter.
// Returns the original when it is already small, cannot be decoded, or would not shrink.
export async function compressImage(file: File): Promise<File> {
  if (file.size <= SMALL_ENOUGH || (await mustKeepOriginal(file))) return file;

  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (context) context.imageSmoothingQuality = "high";
  context?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  if (!context) return file;

  // Safari cannot write WebP and returns a PNG instead. Photos go to JPEG there;
  // PNG and WebP sources stay PNG because they may be transparent.
  let blob = await encode(canvas, "image/webp");
  if (blob?.type !== "image/webp" && !/png|webp/.test(file.type)) blob = await encode(canvas, "image/jpeg");
  if (!blob || blob.size >= file.size) return file;

  const extension = blob.type.replace("image/", "").replace("jpeg", "jpg");
  return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.${extension}`, { type: blob.type });
}
