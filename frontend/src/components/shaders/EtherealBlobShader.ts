/**
 * Custom GLSL shaders for ethereal, organic blob rendering.
 * Creates flowing, aurora-like visuals with noise-based deformation.
 */

export const etherealBlobVertexShader = `
  uniform float uTime;
  uniform float uNoiseScale;
  uniform float uNoiseStrength;
  uniform float uPulse;
  
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;
  varying float vDisplacement;
  
  // Simplex 3D noise
  vec4 permute(vec4 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  
  float snoise(vec3 v) {
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
      
    float n_ = 1.0/7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }
  
  float fbm(vec3 p) {
    float value = 0.0;
    float amplitude = 0.5;
    float frequency = 1.0;
    
    for (int i = 0; i < 4; i++) {
      value += amplitude * snoise(p * frequency);
      amplitude *= 0.5;
      frequency *= 2.0;
    }
    return value;
  }
  
  void main() {
    vUv = uv;
    vNormal = normal;
    
    // Create organic flowing displacement
    vec3 noisePos = position * uNoiseScale + uTime * 0.15;
    float noise = fbm(noisePos);
    
    // Add pulse animation
    float pulse = sin(uTime * 2.0 + noise * 3.0) * 0.5 + 0.5;
    float displacement = noise * uNoiseStrength * (1.0 + pulse * uPulse * 0.3);
    
    vDisplacement = displacement;
    
    // Displace along normal
    vec3 newPosition = position + normal * displacement;
    vPosition = newPosition;
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
  }
`;

export const etherealBlobFragmentShader = `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uOpacity;
  uniform float uFresnelPower;
  uniform float uGlowIntensity;
  uniform bool uIsHovered;
  uniform bool uIsSelected;
  
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec2 vUv;
  varying float vDisplacement;
  
  void main() {
    // Calculate view direction for fresnel
    vec3 viewDirection = normalize(cameraPosition - vPosition);
    float fresnel = pow(1.0 - abs(dot(viewDirection, vNormal)), uFresnelPower);
    
    // Create flowing color gradient based on displacement and time
    float colorMix1 = sin(vDisplacement * 4.0 + uTime * 0.5) * 0.5 + 0.5;
    float colorMix2 = cos(vDisplacement * 3.0 - uTime * 0.3) * 0.5 + 0.5;
    
    // Blend three colors for aurora-like effect
    vec3 color = mix(uColorA, uColorB, colorMix1);
    color = mix(color, uColorC, colorMix2 * 0.5);
    
    // Add ethereal glow at edges
    color += fresnel * uColorB * uGlowIntensity;
    
    // Interactive states
    if (uIsHovered) {
      color += vec3(0.15);
      color *= 1.2;
    }
    if (uIsSelected) {
      color += vec3(0.1, 0.15, 0.2);
      color *= 1.3;
    }
    
    // Core opacity with fresnel edge glow
    float alpha = uOpacity * (0.7 + fresnel * 0.5);
    
    gl_FragColor = vec4(color, alpha);
  }
`;

// Shader for flowing energy filaments between connected blobs
export const filamentVertexShader = `
  uniform float uTime;
  uniform float uFlowSpeed;
  
  attribute float aProgress;
  
  varying float vProgress;
  varying vec2 vUv;
  
  void main() {
    vProgress = aProgress;
    vUv = uv;
    
    vec3 pos = position;
    
    // Add subtle wave motion
    float wave = sin(aProgress * 6.28318 + uTime * uFlowSpeed) * 0.1;
    pos.y += wave;
    pos.x += cos(aProgress * 6.28318 * 2.0 + uTime * uFlowSpeed * 0.7) * 0.05;
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const filamentFragmentShader = `
  uniform float uTime;
  uniform vec3 uColorStart;
  uniform vec3 uColorEnd;
  uniform float uOpacity;
  uniform float uFlowSpeed;
  
  varying float vProgress;
  varying vec2 vUv;
  
  void main() {
    // Flowing gradient along the filament
    float flow = fract(vProgress - uTime * uFlowSpeed * 0.1);
    
    // Create pulsing energy effect
    float pulse = sin(flow * 6.28318 * 3.0 + uTime) * 0.5 + 0.5;
    float energy = smoothstep(0.0, 0.1, flow) * smoothstep(1.0, 0.9, flow);
    
    // Color blend
    vec3 color = mix(uColorStart, uColorEnd, flow);
    color += pulse * 0.3 * (uColorStart + uColorEnd) * 0.5;
    
    // Fade at edges
    float alpha = energy * uOpacity * (0.5 + pulse * 0.5);
    
    gl_FragColor = vec4(color, alpha);
  }
`;

// Ambient particle atmosphere shader
export const atmosphereVertexShader = `
  uniform float uTime;
  uniform float uPixelRatio;
  
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;
  
  varying vec3 vColor;
  varying float vAlpha;
  
  void main() {
    vColor = aColor;
    
    vec3 pos = position;
    
    // Gentle floating motion
    float floatSpeed = 0.2;
    pos.y += sin(uTime * floatSpeed + aPhase) * 0.5;
    pos.x += cos(uTime * floatSpeed * 0.7 + aPhase * 1.3) * 0.3;
    pos.z += sin(uTime * floatSpeed * 0.5 + aPhase * 0.8) * 0.2;
    
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    
    // Size based on distance
    float size = aScale * uPixelRatio * (300.0 / -mvPosition.z);
    gl_PointSize = size;
    
    // Fade based on depth
    vAlpha = smoothstep(100.0, 20.0, -mvPosition.z) * 0.6;
    
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const atmosphereFragmentShader = `
  varying vec3 vColor;
  varying float vAlpha;
  
  void main() {
    // Soft circular particle
    float dist = length(gl_PointCoord - vec2(0.5));
    float alpha = smoothstep(0.5, 0.0, dist) * vAlpha;
    
    gl_FragColor = vec4(vColor, alpha);
  }
`;

