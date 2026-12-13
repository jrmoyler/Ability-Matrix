import test from 'node:test';
import assert from 'node:assert/strict';
import { Color, UniformsUtils } from 'three';
import { settings } from '../packs/sandbox/src/config/settings.js';
import { PostProcessing } from '../packs/sandbox/src/postprocessing/PostProcessing.js';
import { DistortionShader } from '../packs/sandbox/src/postprocessing/DistortionShader.js';
import { GradeShader } from '../packs/sandbox/src/postprocessing/GradeShader.js';

test('disabling scene effects retains the HDR boundary and skips the refraction draw', () => {
  const flags = { ...settings.post };
  const distortionPass = { enabled: true, uniforms: UniformsUtils.clone(DistortionShader.uniforms) };
  const gradePass = { uniforms: UniformsUtils.clone(GradeShader.uniforms) };
  gradePass.uniforms.uFlashColor.value = new Color();
  const calls = [];
  const post = {
    bloomPass: {}, gradePass, distortionPass,
    _renderDepth() { calls.push('depth'); },
    _renderDistortion() { calls.push('distortion'); },
    gl: { setRenderTarget() {} }, composer: { render() { calls.push('composer'); } }
  };
  try {
    settings.post.enabled = false;
    PostProcessing.prototype.sync.call(post, 0, { color: new Color(), strength: 0 });
    assert.equal(distortionPass.enabled, true);
    assert.equal(distortionPass.uniforms.uScale.value, 0);
    assert.equal(distortionPass.uniforms.uRollOff.value, false);
    assert.equal(post.bloomPass.enabled, false);
    PostProcessing.prototype.render.call(post);
    assert.deepEqual(calls, ['depth', 'composer']);
    settings.post.enabled = true;
    settings.post.distortion = 0;
    settings.post.bloomStrength = 0.3;
    PostProcessing.prototype.sync.call(post, 0, { color: new Color(), strength: 0 });
    assert.equal(distortionPass.enabled, true);
    assert.equal(distortionPass.uniforms.uRollOff.value, true);
    assert.equal(post.bloomPass.enabled, true);
  } finally {
    Object.assign(settings.post, flags);
  }
});

// Uses the same optional Chromium/Playwright environment as the gameplay captures.
test('the actual pre-bloom shader isolates invalid channels and preserves finite highlights', {
  skip: !process.env.PLAYWRIGHT_MODULE && 'supply PLAYWRIGHT_MODULE to run GPU readback'
}, async () => {
  const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE, headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage();
    const results = await page.evaluate(({fragment, grade}) => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl || !gl.getExtension('EXT_color_buffer_float')) throw Error('Float framebuffer unavailable');
      const compile = (type, code) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, code);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
        return shader;
      };
      const program = gl.createProgram();
      gl.attachShader(program, compile(gl.VERTEX_SHADER, `#version 300 es
        out vec2 vUv;
        void main() {
          vUv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
          gl_Position = vec4(vUv * 2.0 - 1.0, 0, 1);
        }`));
      // ShaderMaterial supplies this WebGL2 compatibility preamble.
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, `#version 300 es
        precision highp float;
        #define varying in
        #define texture2D texture
        out vec4 result;
        #define gl_FragColor result
        ` + fragment));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const texture = (unit, data) => {
        const tex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 3, 1, 0, gl.RGBA, gl.FLOAT, data);
        return tex;
      };
      texture(0, new Float32Array([NaN, 2, Infinity, 1, 0.25, 3, 8, 1, 65504, -2, 512, 1]));
      texture(1, new Float32Array([NaN, 0, 1, 1, Infinity, 0, 1, 1, 0.5, 0.5, 0, 0]));
      texture(3, new Float32Array([0.98,0,0,0, 0.995,0,0,0, 0.995,0,0,0]));
      gl.uniform1i(gl.getUniformLocation(program,'tWorldDepth'),3);
      const output = texture(2, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, output, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('Invalid framebuffer');
      gl.viewport(0, 0, 3, 1);
      gl.uniform1i(gl.getUniformLocation(program, 'tDiffuse'), 0);
      gl.uniform1i(gl.getUniformLocation(program, 'tDistortion'), 1);
      const hdr = [[0, 0], [0.1, 0], [0.1, 1], [0.1, 1, .1]].map(([scale, rollOff, near = 0]) => {
        gl.uniform1f(gl.getUniformLocation(program,'uNear'),near);
        gl.uniform1i(gl.getUniformLocation(program, 'uRollOff'), rollOff);
        gl.uniform1f(gl.getUniformLocation(program, 'uScale'), scale);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const pixels = new Float32Array(12);
        gl.readPixels(0, 0, 3, 1, gl.RGBA, gl.FLOAT, pixels);
        return Array.from(pixels);
      });
      // Reuse the fullscreen triangle and float target to exercise display grading.
      const display = gl.createProgram();
      const vertex = gl.getAttachedShaders(program).find(shader =>
        gl.getShaderParameter(shader, gl.SHADER_TYPE) === gl.VERTEX_SHADER);
      gl.attachShader(display, vertex);
      gl.attachShader(display, compile(gl.FRAGMENT_SHADER, `#version 300 es
        precision highp float;
        #define varying in
        #define texture2D texture
        out vec4 result;
        #define gl_FragColor result
        ` + grade));
      gl.linkProgram(display);
      if (!gl.getProgramParameter(display, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(display));
      gl.useProgram(display);
      for (const key of ['uGain','uContrast','uSaturation','uFlashStrength']) {
        gl.uniform1f(gl.getUniformLocation(display,key),1);
      }
      gl.uniform3f(gl.getUniformLocation(display,'uFlashColor'),1,1,1);
      const flash = green => {
        texture(0, new Float32Array([0,0,0,1, 0,green,0,1, 0,0,0,1]));
        gl.drawArrays(gl.TRIANGLES,0,3);
        const pixel = new Float32Array(4);
        gl.readPixels(0,0,1,1,gl.RGBA,gl.FLOAT,pixel);
        return pixel[0];
      };
      return [...hdr, [flash(0),flash(1)]];
    }, { fragment: DistortionShader.fragmentShader, grade: GradeShader.fragmentShader });
    const [flat, outline] = results.pop();
    assert.ok(Math.abs(flat - .36) < .001);
    assert.ok(outline > 0 && outline < flat / 2);
    const relief = results.pop();
    const graded = results.pop();
    assert.ok(relief[1] > 0 && relief[1] < graded[1]);
    assert.ok(relief[6] > 0 && relief[6] < graded[6]);
    assert.equal(relief[6] / relief[4],32);
    assert.deepEqual(graded.slice(0, 8), [0, 2, 0, 1, 0.125, 1.5, 4, 1]);
    assert.ok(graded[8] > 4 && graded[8] < 5);
    assert.equal(graded[9], 0);
    assert.equal(graded[10], graded[8] / 2);
    for (const result of results) assert.deepEqual(result, [0, 2, 0, 1, 0.25, 3, 8, 1, 1024, 0, 512, 1]);
  } finally {
    await browser.close();
  }
});
