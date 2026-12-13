// The discharge draws two additive braids per link, one core per target,
// and a second pass of forked bolts. Budget light across those layers as
// the lattice grows. The parent refreshes its editor uniforms every step.
export function relayPresentation(Base) {
  return class ArcRelayPresentation extends Base {
    _frame(dt) {
      super._frame(dt);
      // Keep a single strike crisp, with diminishing gain per additional
      // relay. Bound the correction so distant branches stay legible.
      const share = Math.pow(Math.min(5, Math.max(1, this._nodeCount)), -0.85);
      this.forks.material.uniforms.uGain.value = 0.55 * share;
      this.prongMaterial.userData.uniforms.uProngGlow.value *= 0.58;
      for (const tether of this.tethers) {
        if (!tether.active) continue;
        const u = tether.material.uniforms;
        u.uIntensity.value *= 0.56 * share;
        u.uGlowWidth.value *= 0.66;
        u.uPulseGlow.value *= 0.72;
        // Prevent the snap from expanding a link into a solid white band.
        u.uWidthScale.value = Math.min(1.28, u.uWidthScale.value);
        u.uLevel.value = Math.min(1.55, u.uLevel.value);
      }
      for (let i = 0; i < this._nodeCount; i++) {
        const node = this.nodes[i];
        const u = node.coreMaterial.uniforms;
        u.uIntensity.value *= 0.72 * share;
        u.uBall.value *= 0.72;
        node.warpMaterial.uniforms.uStrength.value *= 0.55 * share;
      }
    }
  };
}
