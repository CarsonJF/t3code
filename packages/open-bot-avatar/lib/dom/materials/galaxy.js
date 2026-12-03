import { galaxyAnimates, renderGalaxy } from '../galaxy/renderer.js';
/**
 * Opt-in galaxy finish (a T3 addition): a drifting night sky with twinkling stars over the
 * body's volume, animated by `look.time`; one still frame on a software renderer. No WebGL
 * context is created until the finish is first drawn.
 */
export const galaxy = {
    id: 'galaxy',
    margin: 1,
    get animated() {
        return galaxyAnimates();
    },
    render: (shape, view, look, scale) => renderGalaxy(shape, view, look.time ?? 0, scale),
};
