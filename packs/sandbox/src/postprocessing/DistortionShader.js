/**
 * Applies the screen-space refraction buffer written by LAYER.DISTORTION.
 *
 * The buffer holds an offset encoded around 0.5 in RG, a strength in B and a
 * coverage mask in A, so heat haze, water refraction and airbending pressure
 * waves all warp the frame through this single pass.
 */
export const DistortionShader = {
  name: 'DistortionShader',

  uniforms: {
    tDiffuse: { value: null },
    tDistortion: { value: null },
    uScale: { value: 0.03 },
    uRollOff: { value: false }
  },

  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,

  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform sampler2D tDistortion;
    uniform float uScale;
    uniform bool uRollOff;
    varying vec2 vUv;

    // This resample is also the last HDR write before bloom. A non-finite
    // texel spreads through all five blur levels and their additive composite.
    // 1024 preserves the scene's HDR range with headroom for that sum in FP16.
    float bloomChannel(float radiance) {
      if (isnan(radiance) || isinf(radiance)) return 0.0;
      return clamp(radiance, 0.0, 1024.0);
    }

    void main() {
      vec2 uv = vUv;
      if (uScale != 0.0) {
        vec4 d = texture2D(tDistortion, vUv);
        vec2 offset = (d.rg - 0.5) * 2.0 * d.b * d.a * uScale;
        if (!any(isnan(offset)) && !any(isinf(offset))) {
          uv = clamp(vUv + offset, vec2(0.0), vec2(1.0));
        }
      }
      vec4 source = texture2D(tDiffuse, uv);
      vec3 hdr = vec3(bloomChannel(source.r), bloomChannel(source.g), bloomChannel(source.b));
      // Overlapping additive casts feed the bloom pyramid before ACES sees
      // them. Preserve ordinary light and roll only hot cores toward 5 HDR.
      // A single gain retains elemental hue, unlike a per-channel clamp.
      if (uRollOff) {
        float peak = max(hdr.r, max(hdr.g, hdr.b));
        float excess = max(0.0, peak - 2.0);
        float compressed = 2.0 + 3.0 * excess / (3.0 + excess);
        hdr *= compressed / max(2.0, peak);
      }
      gl_FragColor = vec4(hdr, 1.0);
    }
  `
};
