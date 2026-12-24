export interface Pose { yaw: number; pitch: number; dist: number; target: number[]; shift?: number }
export interface Viewer {
  go(to: Partial<Pose>, ms?: number): void;
  zoom(factor: number): void;
  turn(yaw: number, pitch: number): void;
  show(group: string, visible: boolean): void;
  project(point: number[]): [number, number] | null;
  redraw(): void;
  destroy(): void;
  readonly yaw: number;
  readonly stats: { triangles: number; draws: number; frames: number; cam: Pose; error: number };
}
export function createViewer(
  canvas: HTMLCanvasElement,
  options: { url: string; home: Pose; backdrop?: string; lightYaw?: number; noShadow?: RegExp; limits?: Record<string, number>; onFrame?: (v: Viewer) => void; onLost?: () => void },
): Promise<Viewer>;
