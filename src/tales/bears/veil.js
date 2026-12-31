/**
 * @file The dark round a keyhole: all the picture is dark but for one round hole, with a little slot at its
 * foot, as through a lock, and an eye beside it that blinks. It is drawn over everything, so the camera may
 * stand where it likes.
 */

import { Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from 'three';

const SHADER = /* glsl */`
  uniform vec2 at;
  uniform float radius;
  uniform float aspect;
  uniform float eye;
  uniform float open;
  varying vec2 p;
  void main() {
    vec2 d = vec2( ( p.x - at.x ) * aspect, p.y - at.y );
    // Round above, and the slot of a lock below.
    float round = length( d ) - radius;
    float slot = max( abs( d.x ) - radius * 0.34 + d.y * 0.35, max( d.y, -d.y - radius * 1.7 ) );
    float outside = min( round, slot );
    float dark = smoothstep( -0.012, 0.012, outside );
    vec3 rim = vec3( 0.75, 0.55, 0.22 ) * ( 1.0 - smoothstep( 0.012, 0.035, outside ) );
    vec3 colour = vec3( 0.09, 0.06, 0.08 ) + rim * 0.6;
    // Who looks: an eye beside the hole, on the side where there is room.
    float side = at.x < 0.0 ? 1.0 : -1.0;
    vec2 e = ( d - vec2( side * radius * 1.65, radius * 0.45 ) ) / ( radius * 0.42 );
    float lid = open * 0.62 * max( 0.0, 1.0 - e.x * e.x );
    if ( eye > 0.5 && abs( e.x ) < 1.0 ) {
      float white = 1.0 - smoothstep( -0.04, 0.02, abs( e.y ) - lid );
      vec3 ball = vec3( 0.96, 0.94, 0.9 );
      vec2 gaze = e - vec2( -side * 0.22, 0.0 );
      if ( length( gaze ) < 0.38 ) ball = vec3( 0.33, 0.52, 0.72 );
      if ( length( gaze ) < 0.19 ) ball = vec3( 0.08, 0.1, 0.14 );
      if ( length( gaze - vec2( 0.1, 0.12 ) ) < 0.08 ) ball = vec3( 1.0 );
      colour = mix( colour, ball, white );
      // The upper lid with its lashes, also when it is shut.
      float line = 1.0 - smoothstep( 0.05, 0.09, abs( e.y - lid - 0.02 ) );
      float lash = step( 0.72, fract( e.x * 3.0 ) ) * step( lid, e.y ) * step( e.y, lid + 0.28 );
      colour = mix( colour, vec3( 0.95, 0.75, 0.3 ), max( line, lash ) );
    }
    gl_FragColor = vec4( colour, dark );
  }`;

/** @param {import('three').Object3D} scene */
export function createVeil(scene) {
  const material = new ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: { at: { value: new Vector2(0, 0) }, radius: { value: 0.3 }, aspect: { value: 1 }, eye: { value: 0 }, open: { value: 1 } },
    vertexShader: 'varying vec2 p; void main() { p = position.xy; gl_Position = vec4( position.xy, 0.0, 1.0 ); }',
    fragmentShader: SHADER,
  });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 50;
  mesh.visible = false;
  scene.add(mesh);
  const u = material.uniforms;
  /** Where the hole goes to, in the world, and how wide it becomes. @type {{ at: number[], size: number }} */
  let goal = { at: [0, 1, 0], size: 0.6 };
  let now = { at: [0, 1, 0], size: 0.6 };
  let blink = 2.4;
  let time = 0;
  return {
    /**
     * Darkness with a hole round a point of the world.
     * @param {number[]} at @param {number} size its radius in units there
     * @param {{ eye?: boolean, at_once?: boolean }} [how]
     */
    look(at, size, how = {}) {
      goal = { at: [...at], size };
      if (how.eye !== undefined) u.eye.value = how.eye ? 1 : 0;
      if (how.at_once || !mesh.visible) now = { at: [...at], size };
      mesh.visible = true;
    },
    hide() {
      mesh.visible = false;
      u.eye.value = 0;
    },
    /** The eye blinks now. */
    blink() {
      blink = 0;
    },
    /**
     * The hole stays on its place in the world while the camera moves.
     * @param {number} dt @param {ReturnType<typeof import('../../render/stage/theatre.js').createTheatre>} theatre
     */
    update(dt, theatre) {
      if (!mesh.visible) return;
      time += dt;
      const k = 1 - Math.exp(-dt * 5);
      now = { at: now.at.map((v, i) => v + (goal.at[i] - v) * k), size: now.size + (goal.size - now.size) * k };
      const { width, height } = theatre.engine.canvas.getBoundingClientRect();
      const on = theatre.onScreen(now.at[0], now.at[1], now.at[2]);
      u.at.value.set((on.x / width) * 2 - 1, 1 - (on.y / height) * 2);
      u.radius.value = (now.size * on.unit) / (height / 2);
      u.aspect.value = width / height;
      blink -= dt;
      if (blink < -0.16) blink = 2 + (Math.sin(time) + 1) * 1.2;
      u.open.value = blink < 0 ? 0.04 : 1;
    },
  };
}
