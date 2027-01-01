import { describe, expect, it } from 'vitest';
import { moveWithCollision } from './movement';

const bounds = { minX: -30, maxX: 30, minZ: -30, maxZ: 30 };

describe('moveWithCollision', () => {
  it('moves in the requested direction', () => {
    expect(moveWithCollision({ x: 0, z: 0 }, { x: 1, z: 0 }, 4, 0.5, [], bounds))
      .toEqual({ x: 4, z: 0 });
  });

  it('stops at a box obstacle and slides on the other axis', () => {
    const obstacle = { kind: 'box' as const, minX: 2, maxX: 4, minZ: -2, maxZ: 2 };
    const moved = moveWithCollision({ x: 0, z: 0 }, { x: 1, z: 1 }, 3, 0.5, [obstacle], bounds);
    expect(moved.x).toBe(0);
    expect(moved.z).toBeCloseTo(2.121320343559643);
  });

  it('stops at a circle obstacle', () => {
    const obstacle = { kind: 'circle' as const, x: 3, z: 0, radius: 2 };
    expect(moveWithCollision({ x: 0, z: 0 }, { x: 1, z: 0 }, 3, 0.5, [obstacle], bounds))
      .toEqual({ x: 0, z: 0 });
  });

  it('clamps movement to map bounds', () => {
    expect(moveWithCollision({ x: 29, z: 29 }, { x: 1, z: 1 }, 5, 0.5, [], bounds))
      .toEqual({ x: 29.5, z: 29.5 });
  });
});
