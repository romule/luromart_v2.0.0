export interface PreparedImage {
  file: File;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  sizeKb: number;
  qualityTier: "retina" | "hd";
}

const ALLOWED_INPUT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read this image file."));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

export async function prepareImageForUpload(
  inputFile: File,
  options?: {
    maxDimension?: number;
    quality?: number;
    recommendedMinWidth?: number;
    minWidth?: number;
    minHeight?: number;
    requireLandscape?: boolean;
  },
): Promise<PreparedImage> {
  if (!ALLOWED_INPUT_TYPES.has(inputFile.type)) {
    throw new Error("Please select a JPG, PNG, WebP, or AVIF image.");
  }

  if (inputFile.size > 25 * 1024 * 1024) {
    throw new Error("File is too large (max 25 MB before optimization).");
  }

  const maxDimension = options?.maxDimension ?? 2880;
  const quality = options?.quality ?? 0.9;
  const recommendedMinWidth = options?.recommendedMinWidth ?? 1920;

  const img = await loadImageElement(inputFile);
  const originalWidth = img.naturalWidth;
  const originalHeight = img.naturalHeight;

  if (options?.requireLandscape && originalWidth <= originalHeight) {
    throw new Error(
      `Hero backgrounds must be horizontal (landscape). This photo is ${originalWidth} × ${originalHeight}px — use My Works for vertical or square paintings.`,
    );
  }

  if (
    (options?.minWidth && originalWidth < options.minWidth) ||
    (options?.minHeight && originalHeight < options.minHeight)
  ) {
    const reqW = options?.minWidth ?? 0;
    const reqH = options?.minHeight ?? 0;
    throw new Error(
      `Image is too small (${originalWidth} × ${originalHeight}px). Hero backgrounds require at least ${reqW} × ${reqH}px so the homepage stays sharp.`,
    );
  }

  // Never upscale — only scale down oversized camera/DSLR originals
  const largestSide = Math.max(originalWidth, originalHeight);
  const scale = largestSide > maxDimension ? maxDimension / largestSide : 1;
  const targetWidth = Math.max(1, Math.round(originalWidth * scale));
  const targetHeight = Math.max(1, Math.round(originalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Browser image processing is unavailable.");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  const webpBlob = await canvasToBlob(canvas, "image/webp", quality);

  let finalFile: File;
  if (webpBlob && webpBlob.size > 0 && webpBlob.size <= 10 * 1024 * 1024) {
    const baseName = inputFile.name
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9-_]/g, "-")
      .slice(0, 48);
    finalFile = new File([webpBlob], `${baseName || "artwork"}.webp`, {
      type: "image/webp",
    });
  } else {
    if (inputFile.size > 10 * 1024 * 1024) {
      throw new Error(
        "Optimized image still exceeds the 10 MB limit. Try a slightly smaller file.",
      );
    }
    finalFile = inputFile;
  }

  const qualityTier: PreparedImage["qualityTier"] =
    targetWidth >= recommendedMinWidth ? "retina" : "hd";

  return {
    file: finalFile,
    width: targetWidth,
    height: targetHeight,
    originalWidth,
    originalHeight,
    sizeKb: Math.max(1, Math.round(finalFile.size / 1024)),
    qualityTier,
  };
}
