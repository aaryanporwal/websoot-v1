import sharp from "sharp";

export type ImageMeta = {
  width: number;
  height: number;
  /** Tiny blurred WebP data URL shown while the real image loads. */
  placeholder: string;
};

const PLACEHOLDER_WIDTH = 16;
const CONCURRENCY = 8;

async function readMeta(url: string): Promise<ImageMeta | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const input = Buffer.from(await res.arrayBuffer());
    const image = sharp(input, { failOn: "none" }).rotate();
    const { width, height, orientation } = await image.metadata();
    if (!width || !height) return null;
    // EXIF orientations 5-8 swap the displayed axes.
    const swapped = orientation !== undefined && orientation >= 5;
    const tiny = await image
      .resize(PLACEHOLDER_WIDTH)
      .webp({ quality: 40 })
      .toBuffer();
    return {
      width: swapped ? height : width,
      height: swapped ? width : height,
      placeholder: `data:image/webp;base64,${tiny.toString("base64")}`,
    };
  } catch {
    return null;
  }
}

/**
 * Downloads each image once at build time to get its intrinsic size (so the page
 * reserves space and never shifts) and a blur-up placeholder. Images that can't
 * be read map to null and fall back to a plain lazy <img>.
 */
export async function readImageMeta(
  urls: string[],
): Promise<Map<string, ImageMeta | null>> {
  const result = new Map<string, ImageMeta | null>();
  const queue = [...new Set(urls)];
  async function worker() {
    for (let url = queue.shift(); url; url = queue.shift()) {
      result.set(url, await readMeta(url));
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return result;
}
