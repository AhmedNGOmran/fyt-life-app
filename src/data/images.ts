// Exercise photos, embedded as base64 data URIs.
// GitHub's connection can only push text files, not binary photos,
// so the photos live here as text. The app works exactly the same:
// React Native <Image> accepts data URIs. Originals are in
// assets/images/ (kept locally, not pushed to GitHub).
// Regenerate with: python3 scripts/embed_images.py

import { IMAGES_1 } from "./images-1";
import { IMAGES_2 } from "./images-2";
import { IMAGES_3 } from "./images-3";
import { IMAGES_4 } from "./images-4";

export const EXERCISE_IMAGES: Record<string, { uri: string }> = {
  ...IMAGES_1, ...IMAGES_2, ...IMAGES_3, ...IMAGES_4,
};
