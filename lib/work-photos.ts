/**
 * Photos of the work, one list per activity and kid. They stay on this device
 * (never synced: they are large and private) and show in the Learning Record.
 */

export const PHOTOS_KEY = 'al_work_photos_v1';

export const photoKey = (slug: string, kidId: string) => `${slug}__${kidId}`;

export function loadPhotos(): Record<string, string[]> {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(PHOTOS_KEY) || '{}') ?? {};
  } catch {
    return {};
  }
}

/** Downscale an uploaded image to keep localStorage small; returns a JPEG data URL. */
export function resizeImage(file: File, max = 700): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('no canvas'));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.62));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/** Save one photo for each kid who did the activity. */
export async function addWorkPhoto(slug: string, kidIds: string[], file: File): Promise<'saved' | 'unreadable' | 'full'> {
  let url: string;
  try {
    url = await resizeImage(file);
  } catch {
    return 'unreadable';
  }
  const all = loadPhotos();
  for (const id of kidIds) all[photoKey(slug, id)] = [...(all[photoKey(slug, id)] ?? []), url];
  try {
    localStorage.setItem(PHOTOS_KEY, JSON.stringify(all));
    return 'saved';
  } catch {
    return 'full';
  }
}
