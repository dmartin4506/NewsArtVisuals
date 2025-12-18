/**
 * Custom 3D fluid physics engine for ethereal keyword particles.
 * Creates organic, flowing movement patterns.
 */
import * as THREE from 'three';
import { KeywordParticle, Keyword, KeywordRelationship } from '../types';

export interface PhysicsConfig {
  gravitationalConstant: number;
  viscosity: number;
  brownianMotion: number;
  boundaryStrength: number;
  boundarySize: number;
  orbitalInfluence: number;
  flowField: boolean;
}

const DEFAULT_CONFIG: PhysicsConfig = {
  gravitationalConstant: 0.25,
  viscosity: 0.98,
  brownianMotion: 0.06,
  boundaryStrength: 0.08,
  boundarySize: 60,
  orbitalInfluence: 0.015,
  flowField: true,
};

/**
 * Beautiful color palette based on sentiment
 * Creates ethereal, aurora-like colors
 */
export function sentimentToColor(sentiment: number): string {
  if (sentiment > 0.25) {
    // Positive: warm ethereal (rose to amber)
    const t = (sentiment - 0.25) / 0.75;
    const hue = 340 + t * 30; // Rose to coral
    const sat = 70 + t * 15;
    const light = 65 + t * 10;
    return `hsl(${hue}, ${sat}%, ${light}%)`;
  } else if (sentiment < -0.25) {
    // Negative: cool ethereal (indigo to cyan)
    const t = Math.abs(sentiment + 0.25) / 0.75;
    const hue = 220 + t * 20; // Indigo to blue
    const sat = 65 + t * 20;
    const light = 60 + t * 15;
    return `hsl(${hue}, ${sat}%, ${light}%)`;
  } else {
    // Neutral: lavender/teal ethereal
    const t = (sentiment + 0.25) / 0.5;
    const hue = 260 + t * 20; // Lavender to soft purple
    const sat = 50 + Math.abs(sentiment) * 30;
    const light = 70;
    return `hsl(${hue}, ${sat}%, ${light}%)`;
  }
}

/**
 * Simplex-like noise function for organic movement
 */
function noise3D(x: number, y: number, z: number, time: number): THREE.Vector3 {
  const scale = 0.1;
  const t = time * 0.3;
  
  return new THREE.Vector3(
    Math.sin(x * scale + t) * Math.cos(z * scale * 0.7 + t * 0.5),
    Math.cos(y * scale + t * 0.8) * Math.sin(x * scale * 0.6 + t * 0.3),
    Math.sin(z * scale + t * 0.6) * Math.cos(y * scale * 0.8 + t * 0.7)
  ).multiplyScalar(0.01);
}

/**
 * Initialize particles from keywords with organic distribution
 */
export function initializeParticles(
  keywords: Keyword[],
  _relationships: KeywordRelationship[]
): KeywordParticle[] {
  const particles: KeywordParticle[] = [];
  const boundarySize = DEFAULT_CONFIG.boundarySize;

  // Sort by importance for better initial layout
  const sortedKeywords = [...keywords].sort(
    (a, b) => b.importance_score - a.importance_score
  );

  sortedKeywords.forEach((keyword, index) => {
    // Calculate size based on importance and frequency
    const size = 0.4 + keyword.importance_score * 2.2 + (keyword.frequency / 60) * 0.6;

    // Spiral distribution for more organic initial layout
    const angle = index * 2.39996; // Golden angle
    const radius = Math.sqrt(index + 1) * 3.5;
    const height = (Math.random() - 0.5) * boundarySize * 0.4;

    const position: [number, number, number] = [
      Math.cos(angle) * radius + (Math.random() - 0.5) * 2,
      Math.sin(angle) * radius + (Math.random() - 0.5) * 2,
      height + (Math.random() - 0.5) * 3,
    ];

    // Gentle initial velocity
    const velocity: [number, number, number] = [
      (Math.random() - 0.5) * 0.05,
      (Math.random() - 0.5) * 0.05,
      (Math.random() - 0.5) * 0.03,
    ];

    particles.push({
      id: keyword.id,
      text: keyword.text,
      position,
      velocity,
      mass: keyword.importance_score + 0.5,
      size,
      color: sentimentToColor(keyword.avg_sentiment),
      sentiment: keyword.avg_sentiment,
      frequency: keyword.frequency,
      importance: keyword.importance_score,
      entity_type: keyword.entity_type,
    });
  });

  return particles;
}

/**
 * Build a relationship map for fast lookup
 */
export function buildRelationshipMap(
  relationships: KeywordRelationship[]
): Map<number, Map<number, number>> {
  const relationshipMap = new Map<number, Map<number, number>>();

  relationships.forEach((rel) => {
    if (!relationshipMap.has(rel.keyword_1_id)) {
      relationshipMap.set(rel.keyword_1_id, new Map());
    }
    if (!relationshipMap.has(rel.keyword_2_id)) {
      relationshipMap.set(rel.keyword_2_id, new Map());
    }

    relationshipMap.get(rel.keyword_1_id)!.set(rel.keyword_2_id, rel.strength);
    relationshipMap.get(rel.keyword_2_id)!.set(rel.keyword_1_id, rel.strength);
  });

  return relationshipMap;
}

let globalTime = 0;

/**
 * Update physics simulation with organic, flowing movement
 */
export function updatePhysics(
  particles: KeywordParticle[],
  relationshipMap: Map<number, Map<number, number>>,
  deltaTime: number,
  config: PhysicsConfig = DEFAULT_CONFIG
): void {
  const dt = Math.min(deltaTime, 0.05);
  globalTime += dt;

  particles.forEach((particle, i) => {
    const forces = new THREE.Vector3(0, 0, 0);
    const pos = new THREE.Vector3(...particle.position);

    // Flow field influence - creates organic swirling motion
    if (config.flowField) {
      const flowForce = noise3D(pos.x, pos.y, pos.z, globalTime);
      forces.add(flowForce.multiplyScalar(config.brownianMotion * 10));
    }

    // Attraction/repulsion between particles
    particles.forEach((otherParticle, j) => {
      if (i === j) return;

      const pos2 = new THREE.Vector3(...otherParticle.position);
      const direction = pos2.clone().sub(pos);
      const distance = direction.length();

      if (distance < 0.5) return; // Avoid singularity

      // Base force - softer attraction/repulsion
      const idealDistance = (particle.size + otherParticle.size) * 1.5;
      let forceMagnitude = 0;

      if (distance < idealDistance) {
        // Soft repulsion when too close
        forceMagnitude = -(idealDistance - distance) * 0.05;
      } else if (distance < idealDistance * 3) {
        // Gentle attraction at medium range
        forceMagnitude =
          (config.gravitationalConstant * particle.mass * otherParticle.mass) /
          (distance * distance) * 0.3;
      }

      // Amplify force for related particles
      const relationshipStrength =
        relationshipMap.get(particle.id)?.get(otherParticle.id) || 0;
      const relationshipMultiplier = 1 + relationshipStrength * 3;

      direction.normalize().multiplyScalar(forceMagnitude * relationshipMultiplier);
      forces.add(direction);
    });

    // Organic orbital motion around center
    const orbitForce = new THREE.Vector3(-pos.y, pos.x, 0)
      .normalize()
      .multiplyScalar(config.orbitalInfluence);
    forces.add(orbitForce);

    // Gentle Brownian motion
    forces.add(
      new THREE.Vector3(
        (Math.random() - 0.5) * config.brownianMotion,
        (Math.random() - 0.5) * config.brownianMotion,
        (Math.random() - 0.5) * config.brownianMotion * 0.5
      )
    );

    // Soft boundary - gradual force increase
    const boundarySize = config.boundarySize;
    const boundaryZone = boundarySize * 0.7;

    ['x', 'y', 'z'].forEach((axis, idx) => {
      const posValue = pos.getComponent(idx);
      const zone = axis === 'z' ? boundaryZone * 0.4 : boundaryZone;

      if (Math.abs(posValue) > zone) {
        const overshoot = Math.abs(posValue) - zone;
        const force = -Math.sign(posValue) * overshoot * config.boundaryStrength * 0.5;
        if (idx === 0) forces.x += force;
        else if (idx === 1) forces.y += force;
        else forces.z += force;
      }
    });

    // Update velocity with smooth acceleration
    const acceleration = forces.divideScalar(particle.mass);
    particle.velocity[0] += acceleration.x * dt;
    particle.velocity[1] += acceleration.y * dt;
    particle.velocity[2] += acceleration.z * dt;

    // Apply viscous damping
    particle.velocity[0] *= config.viscosity;
    particle.velocity[1] *= config.viscosity;
    particle.velocity[2] *= config.viscosity;

    // Clamp velocity for stability
    const maxVel = 2;
    const vel = new THREE.Vector3(...particle.velocity);
    if (vel.length() > maxVel) {
      vel.normalize().multiplyScalar(maxVel);
      particle.velocity = [vel.x, vel.y, vel.z];
    }

    // Update position with smooth interpolation
    particle.position[0] += particle.velocity[0] * dt;
    particle.position[1] += particle.velocity[1] * dt;
    particle.position[2] += particle.velocity[2] * dt;
  });
}

/**
 * FluidPhysics class for managing the simulation
 */
export class FluidPhysicsSimulation {
  particles: KeywordParticle[];
  relationshipMap: Map<number, Map<number, number>>;
  config: PhysicsConfig;

  constructor(
    keywords: Keyword[],
    relationships: KeywordRelationship[],
    config: Partial<PhysicsConfig> = {}
  ) {
    this.particles = initializeParticles(keywords, relationships);
    this.relationshipMap = buildRelationshipMap(relationships);
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  update(deltaTime: number): void {
    updatePhysics(this.particles, this.relationshipMap, deltaTime, this.config);
  }

  getParticles(): KeywordParticle[] {
    return this.particles;
  }

  getParticleById(id: number): KeywordParticle | undefined {
    return this.particles.find((p) => p.id === id);
  }

  setParticlePosition(id: number, position: [number, number, number]): void {
    const particle = this.getParticleById(id);
    if (particle) {
      particle.position = position;
      particle.velocity = [0, 0, 0];
    }
  }
}
