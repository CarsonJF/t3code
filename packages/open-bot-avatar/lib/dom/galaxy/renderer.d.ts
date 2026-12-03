import type { ViewBasis } from '../../render.ts';
import type { MaterialImage } from '../materials/material.ts';
import type { MaterialShape } from '../materials/shape.ts';
export declare function renderGalaxy(shape: MaterialShape, view: ViewBasis, time: number, scale: number): MaterialImage | null;
export declare function galaxyAnimates(): boolean;
