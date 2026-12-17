// Coordinates are in the mirrored, 4:3 stage, with one unit per eye separation.
export function eyePose(keypoints, crop, width, height) {
  const [right, left] = keypoints.map(({ x, y }) => ({
    x: (1 - (x * crop.vw - crop.x) / crop.w) * width,
    y: (y * crop.vh - crop.y) / crop.h * height,
  }));
  const dx = right.x - left.x, dy = right.y - left.y;
  return {
    x: (left.x + right.x) / 2, y: (left.y + right.y) / 2,
    size: Math.hypot(dx, dy), angle: Math.atan2(dy, dx),
  };
}

export function smooth(poses, previous) {
  const pool = new Set(previous);
  return poses.map(next => {
    let nearest, distance = next.size * .55;
    for (const old of pool) {
      const d = Math.hypot(old.x - next.x, old.y - next.y);
      if (d < distance) { nearest = old; distance = d; }
    }
    if (!nearest) return next;
    pool.delete(nearest);
    const weight = Math.min(.9, .42 + distance / next.size);
    for (const k of ['x', 'y', 'size', 'angle']) next[k] = nearest[k] + (next[k] - nearest[k]) * weight;
    return next;
  });
}
