export interface SceneParts { main: string[]; also?: string[] }
export interface DetailStatus { scene: string | null; state: 'light' | 'loading' | 'ready' | 'failed'; done: number; total: number }
export interface DetailStats { scene: string | null; held: string[]; waiting: number; bytes: number; settled: boolean }
export function fetchFile(url: string, options?: { signal?: AbortSignal; stall?: number; cache?: RequestCache }): Promise<Uint8Array>;
export function createDetail<Pic extends { close?(): void }, Tex>(options: {
  scenes: Record<string, SceneParts>;
  urls: Record<string, string>;
  decode: (bytes: Uint8Array) => Promise<Pic>;
  upload: (picture: Pic) => Iterator<unknown, Tex>;
  free: (texture: Tex) => void;
  changed?: () => void;
  onStatus?: (status: DetailStatus) => void;
  small?: boolean; keep?: number; parallel?: number; retries?: number; wait?: number; stall?: number; fade?: number; linger?: number;
  fetcher?: (url: string, options: { signal: AbortSignal; stall: number; cache: RequestCache }) => Promise<Uint8Array>;
  now?: () => number;
}): {
  want(scene: string | null): void;
  retry(): void;
  advance(time?: number): { busy: boolean; sent: boolean };
  level(part: string): { tex: Tex; k: number } | null;
  readonly stats: DetailStats;
  destroy(): void;
};
