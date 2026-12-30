/** The presentation picture of an attraction (src/config/presentation.ts) with its image file. Undefined: show its photograph. */
import type { ImageMetadata } from 'astro';
import { presentation } from '../config/presentation.ts';

export interface PresentationView {
  image: ImageMetadata;
  alt: string;
  /** Width ÷ height, for the equal-height rows. */
  ratio: number;
}

const images = import.meta.glob<{ default: ImageMetadata }>('/src/assets/presentation/*.jpg', { eager: true });

export function presentationView(slug: string, place: 'home' | 'catalogue'): PresentationView | undefined {
  const picture = presentation[slug]?.[place];
  if (!picture) return undefined;
  const image = images[`/src/assets/presentation/${picture.file}`]?.default;
  if (!image) throw new Error(`presentation "${slug}": file src/assets/presentation/${picture.file} not found`);
  return { image, alt: picture.alt, ratio: image.width / image.height };
}
