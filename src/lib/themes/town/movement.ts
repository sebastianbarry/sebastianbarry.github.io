export type Vec2 = { x: number; z: number };

export type CircleObstacle = {
  kind: 'circle';
  x: number;
  z: number;
  radius: number;
};

export type BoxObstacle = {
  kind: 'box';
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

export type Obstacle = CircleObstacle | BoxObstacle;

export type Bounds = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

export function moveWithCollision(
  position: Vec2,
  direction: Vec2,
  distance: number,
  radius: number,
  obstacles: Obstacle[],
  bounds: Bounds
): Vec2 {
  const length = Math.hypot(direction.x, direction.z);
  if (length === 0 || distance === 0) return position;

  const normalizedX = direction.x / length;
  const normalizedZ = direction.z / length;
  const stepX = normalizedX * distance;
  const stepZ = normalizedZ * distance;

  const nextX = clamp(position.x + stepX, bounds.minX + radius, bounds.maxX - radius);
  const resolvedX = collides({ x: nextX, z: position.z }, radius, obstacles)
    ? position.x
    : nextX;

  const nextZ = clamp(position.z + stepZ, bounds.minZ + radius, bounds.maxZ - radius);
  const resolvedZ = collides({ x: resolvedX, z: nextZ }, radius, obstacles)
    ? position.z
    : nextZ;

  return { x: resolvedX, z: resolvedZ };
}

export function collides(position: Vec2, radius: number, obstacles: Obstacle[]): boolean {
  return obstacles.some((obstacle) => {
    if (obstacle.kind === 'circle') {
      return Math.hypot(position.x - obstacle.x, position.z - obstacle.z) < radius + obstacle.radius;
    }

    const closestX = clamp(position.x, obstacle.minX, obstacle.maxX);
    const closestZ = clamp(position.z, obstacle.minZ, obstacle.maxZ);
    return Math.hypot(position.x - closestX, position.z - closestZ) < radius;
  });
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
