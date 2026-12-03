/**
 * The galaxy finish over glass's baked distance field: one WebGL2 context and program for every
 * galaxy avatar on the page, one front hit per ray, and the eyes left to the painter.
 */
import { bakedVolume3D, link } from '../glass/renderer.js';
import { fragmentShader, vertexShader } from './shaders.js';
const MAX_PIXELS = 1024;
const MIN_PIXELS = 32;
const GRID_HI = { xy: 104, z: 36 };
const GRID_LO = { xy: 48, z: 18 };
const REACH = 1.5;
const KEPT_SHAPES = 16;
function createRenderer(onContextRestored) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = MIN_PIXELS;
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true });
    if (!gl)
        return null;
    canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', onContextRestored);
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const software = /swiftshader|llvmpipe|softpipe|software/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '');
    const program = link(gl, vertexShader, fragmentShader);
    gl.useProgram(program);
    const u = Object.fromEntries(['volumeField', 'boxMin', 'boxSpan', 'voxelStep', 'pivot', 'radius', 'bodyHalf', 'pixelSize', 'view', 'time', 'supersample'].map((name) => [name, gl.getUniformLocation(program, name)]));
    gl.bindVertexArray(gl.createVertexArray());
    gl.enable(gl.SCISSOR_TEST);
    gl.uniform1i(u.volumeField, 0);
    // Four rays at the silhouette cost a CPU renderer more than its jagged edge does.
    gl.uniform1i(u.supersample, software ? 0 : 1);
    gl.activeTexture(gl.TEXTURE0);
    const shapes = new Map();
    const shapeOf = (shape, wantHi) => {
        let baked = shapes.get(shape);
        if (baked && (baked.hi || !wantHi)) {
            shapes.delete(shape);
        }
        else {
            if (baked)
                gl.deleteTexture(baked.texture);
            const grid = wantHi ? GRID_HI : GRID_LO;
            const field = bakedVolume3D(shape, grid.xy, grid.z);
            const texture = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_3D, texture);
            gl.texImage3D(gl.TEXTURE_3D, 0, gl.R16F, grid.xy, grid.xy, grid.z, 0, gl.RED, gl.HALF_FLOAT, field.data);
            gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R])
                gl.texParameteri(gl.TEXTURE_3D, wrap, gl.CLAMP_TO_EDGE);
            const b = shape.bounds;
            const rx = (b.maxX - b.minX) / 2;
            const ry = (b.maxY - b.minY) / 2;
            baked = {
                texture, field, hi: wantHi,
                cx: b.minX + rx, cy: b.minY + ry, rx, ry,
                radius: Math.ceil(Math.hypot(rx, ry, field.halfDepth) + REACH),
            };
        }
        // Map order is recency: the first entry is the least recently drawn.
        shapes.set(shape, baked);
        if (shapes.size > KEPT_SHAPES) {
            const [oldest, stale] = shapes.entries().next().value;
            gl.deleteTexture(stale.texture);
            shapes.delete(oldest);
        }
        return baked;
    };
    const shown = { baked: null, pixels: 0, time: NaN, view: null };
    const draw = (shape, view, time, scale) => {
        if (gl.isContextLost())
            return null;
        const baked = shapeOf(shape, scale >= 1.4);
        const { cx, cy, radius } = baked;
        const pixels = Math.min(MAX_PIXELS, Math.max(MIN_PIXELS, Math.ceil(2 * radius * scale)));
        if (canvas.width < pixels)
            canvas.width = canvas.height = pixels;
        const image = { canvas, x: 0, y: canvas.height - pixels, size: pixels, cx, cy, radius, eyes: false };
        if (shown.baked === baked && shown.pixels === pixels && shown.time === time && shown.view === view)
            return image;
        Object.assign(shown, { baked, pixels, time, view });
        gl.bindTexture(gl.TEXTURE_3D, baked.texture);
        gl.uniform3fv(u.boxMin, baked.field.boxMin);
        gl.uniform3fv(u.boxSpan, baked.field.boxSpan);
        gl.uniform2fv(u.voxelStep, baked.field.voxelStep);
        gl.uniform3f(u.pivot, cx, cy, 0);
        gl.uniform1f(u.radius, radius);
        gl.uniform2f(u.bodyHalf, baked.rx, baked.ry);
        gl.uniform1f(u.pixelSize, (2 * radius) / pixels);
        gl.uniform1f(u.time, time);
        gl.uniformMatrix3fv(u.view, false, [view.cY, view.sY * view.sP, -view.sY * view.cP, 0, view.cP, view.sP, view.sY, -view.cY * view.sP, view.facing]);
        gl.viewport(0, 0, pixels, pixels);
        gl.scissor(0, 0, pixels, pixels);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        return image;
    };
    // A CPU-emulated GPU takes tens of milliseconds a coat: hold one frame there.
    return { draw: (shape, view, time, scale) => draw(shape, view, software ? 0 : time, scale), animates: !software };
}
let renderer;
function ready() {
    if (renderer === undefined) {
        renderer = null;
        try {
            renderer = createRenderer(() => (renderer = undefined));
        }
        catch (error) {
            console.warn('open-bot-avatar: galaxy is unavailable, drawing flat', error);
        }
    }
    return renderer;
}
/** Null for a state mark (a capsule) or where WebGL2 is missing: the painter draws flat. */
export function renderGalaxy(shape, view, time, scale) {
    if ('radius' in shape)
        return null;
    return ready()?.draw(shape, view, time, scale) ?? null;
}
/** Whether galaxy moves here: false without WebGL2 or on a software renderer. Creates the context. */
export function galaxyAnimates() {
    return typeof document !== 'undefined' && (ready()?.animates ?? false);
}
