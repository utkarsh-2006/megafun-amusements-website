import type { DetailStats, DetailStatus, SceneParts } from '../viewer3d/detail.js';
/** the approved movements, and the position of one of them at a point (0 to 1) of the loop */
export const MOVES: Record<string, unknown>;
export function moveAt(name: string, t: number, pivot: number[]): number[];
export interface Pose { yaw: number; pitch: number; dist: number; target: number[]; shift?: number; fov?: number }
export interface Viewer {
  go(to: Partial<Pose>, ms?: number): void;
  zoom(factor: number): void;
  turn(yaw: number, pitch: number): void;
  play(on: boolean): void;
  redraw(): void;
  /** the chosen scene, by name: its sharp pictures load and fade in; an overview keeps the light ones */
  scene(name: string): void;
  /** asks again for pictures that did not arrive */
  retry(): void;
  destroy(): void;
  readonly playing: boolean;
  /** moving, paused, idle, off-screen or hidden */
  readonly state: string;
  readonly stats: { triangles: number; draws: number; frames: number; clock: number; bytes: number; texels: number; sharp: DetailStats | null; complete: boolean; state: string; cam: Pose; error: number };
}
export function createViewer(
  canvas: HTMLCanvasElement,
  options: { url: string; fallback?: string; home: Pose; limits?: Record<string, number>; detail?: { scenes: Record<string, SceneParts>; urls: Record<string, string>; onStatus?: (s: DetailStatus) => void }; signal?: AbortSignal; fresh?: boolean; idleAfter?: number; onFrame?: (v: Viewer) => void; onLost?: () => void; onState?: (state: string) => void },
): Promise<Viewer>;
