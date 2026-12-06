/** Fire from a control to make the 3D eye's pupil constrict, like a light being shone. */
export function shineLight(on: boolean) {
  window.dispatchEvent(new CustomEvent('eye:light', { detail: on }));
}
