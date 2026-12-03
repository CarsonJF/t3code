import type { SurfaceEye, ViewBasis } from '../../render.ts';
import { type MaterialShape } from '../materials/shape.ts';
export type GlassShape = MaterialShape;
export interface GlassLook {
    color: string;
    ink: string;
    eyes: SurfaceEye[];
}
export interface GlassImage {
    canvas: HTMLCanvasElement;
    x: number;
    y: number;
    size: number;
    cx: number;
    cy: number;
    radius: number;
}
export declare function renderGlass(shape: GlassShape, view: ViewBasis, look: GlassLook, scale: number): GlassImage | null;
export interface BakedVolume {
    data: Uint16Array;
    boxMin: [number, number, number];
    boxSpan: [number, number, number];
    voxelStep: [number, number];
    halfDepth: number;
    bottomY: number;
}
/** Bake a Volume into a mirror-symmetric 3D R16F signed-distance texture (positive inside). */
export declare function bakeVolume3D(vol: import('../../volume.ts').Volume, nxy: number, nz: number): BakedVolume;
export declare function link(gl: WebGL2RenderingContext, vertex: string, fragment: string): WebGLProgram;
export declare function bakedVolume3D(vol: import('../../volume.ts').Volume, nxy: number, nz: number): BakedVolume;
