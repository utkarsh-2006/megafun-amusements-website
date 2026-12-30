export interface Pose { yaw: number; pitch: number; dist: number; target: number[]; shift?: number; clear?: number; fov?: number }
export interface Viewer {
  go(to: Partial<Pose>, ms?: number): void;
  zoom(factor: number): void;
  turn(yaw: number, pitch: number): void;
  play(on: boolean): void;
  redraw(): void;
  destroy(): void;
  readonly playing: boolean;
  /** moving, paused, idle, off-screen or hidden */
  readonly state: string;
  readonly stats: { triangles: number; draws: number; frames: number; clock: number; bytes: number; state: string; cam: Pose; error: number };
}
export function createViewer(
  canvas: HTMLCanvasElement,
  options: { url: string; fallback?: string; home: Pose; limits?: Record<string, number>; idleAfter?: number; onFrame?: (v: Viewer) => void; onLost?: () => void; onState?: (state: string) => void },
): Promise<Viewer>;
