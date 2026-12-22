// Pixel office engine (UI/UX agent). Draws only what AgentSession.status says.
export * from './behavior.js';
export * from './layout.js';
export * from './scene.js';
export { deskKey, dropDesk, placePieces, type Moves, type PieceName } from './place.js';
export * from './draw.js';
export { PAL } from './palette.js';
export { drawHead, drawTorso, LOOKS, lookFor, roleMark } from './people.js';
export * from './sprites.js';
export * from './team.js';
export { drawZone, wallPlan } from './room.js';
export { Effects, FX_MS, clockHour, daylight } from './fx.js';
export { Breaks, BREAK_AFTER_MS, seeded } from './breaks.js';
export { lookOf, shirtFor } from './tone.js';
export { ROOM } from './palette.js';
export { Cat, CAT_SHY, catArea, hopLift, isBlocked, pickTarget, safestPoint, stepToward, type CatPose } from './cat.js';
