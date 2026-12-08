/** The turntable renders: one picture every 10 degrees, 000 is the front. */
export const FRAME_COUNT = 36
const FRAME_STEP = 360 / FRAME_COUNT

/** The picture nearest to an angle; the angle is unbounded, so a spin can keep going either way. */
export function frameAt(angle: number): number {
  return (((Math.round(angle / FRAME_STEP) % FRAME_COUNT) + FRAME_COUNT) % FRAME_COUNT)
}

/** The file of one picture, named after its angle: 000.webp to 350.webp. */
export function frameSrc(slug: string, frame: number): string {
  return `/products/${slug}/spin/${String(frame * FRAME_STEP).padStart(3, '0')}.webp`
}

/** The angle one picture further (step 1) or back (-1) from the picture nearest to `angle`. */
export function stepAngle(angle: number, step: number): number {
  return (Math.round(angle / FRAME_STEP) + step) * FRAME_STEP
}
