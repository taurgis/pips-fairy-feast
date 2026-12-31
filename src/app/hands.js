/** @file What a finger on the picture and a key do. */

/**
 * @param {Object} parts
 * @param {HTMLCanvasElement} parts.canvas
 * @param {ReturnType<typeof import('./screens.js').createScreens>} parts.screens
 * @param {{ ring(x: number, y: number): void }} parts.marks
 * @param {{ unlock(): void }} parts.audio
 */
export function wireHands({ canvas, screens, marks, audio }) {
  /** The finger that is down, or null. */
  let finger = null;
  const point = (event, down) => {
    const box = canvas.getBoundingClientRect();
    screens.touch(event.clientX - box.left, event.clientY - box.top, down);
  };

  canvas.addEventListener('pointerdown', (event) => {
    if (finger !== null) return;
    finger = event.pointerId;
    canvas.setPointerCapture?.(finger);
    audio.unlock();
    marks.ring(event.clientX, event.clientY);
    point(event, true);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerId === finger) point(event, false);
  });
  const lift = (event) => {
    if (event.pointerId !== finger) return;
    finger = null;
    screens.lift();
  };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('lostpointercapture', lift);

  window.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.repeat) return;
    const { story } = screens;
    if (!story) return;
    const onButton = event.target instanceof window.HTMLButtonElement;
    if (event.key === 'ArrowRight') story.next();
    else if (event.key === 'ArrowLeft') story.back();
    // On a button these keys press the button.
    else if ((event.key === ' ' || event.key === 'Enter') && !onButton && story.step()) event.preventDefault();
  });
}
