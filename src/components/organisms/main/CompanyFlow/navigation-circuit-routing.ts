export type CircuitNode = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  y: number;
};

/** A shared rail above each row, with separate drops to every child. */
export function circuitGroupTracks(
  source: CircuitNode,
  children: CircuitNode[],
): string[] {
  if (!children.length) return [];
  const first = children[0];
  if (children.length === 1 && first.top <= source.bottom) {
    const start = source.right + 3;
    const end = first.left - 3;
    if (Math.abs(source.y - first.y) < 2)
      return [`M ${start} ${source.y} H ${end}`];
    const turn = (start + end) / 2;
    return [`M ${start} ${source.y} H ${turn} V ${first.y} H ${end}`];
  }
  const rows: CircuitNode[][] = [];
  children.forEach((child) => {
    const row = rows.find(
      (candidate) => Math.abs(candidate[0].top - child.top) < 2,
    );
    if (row) row.push(child);
    else rows.push([child]);
  });
  return rows.flatMap((row, index) => {
    const top = Math.min(...row.map((child) => child.top));
    const lane = top - 6;
    const centers = row.map((child) => (child.left + child.right) / 2);
    const sourceX = (source.left + source.right) / 2;
    const railX =
      Math.min(source.left, ...children.map((child) => child.left)) - 8;
    const beside = index === 0 && Math.abs(top - source.top) < 3;
    const sideRail = source.right + 8;
    const entry = beside ? sideRail : index === 0 ? sourceX : railX;
    const paths = beside
      ? [`M ${source.right + 3} ${source.y} H ${sideRail} V ${lane}`]
      : index === 0
        ? [`M ${sourceX} ${source.bottom + 2} V ${lane}`]
        : [`M ${source.left - 3} ${source.y} H ${railX} V ${lane}`];
    paths.push(
      `M ${Math.min(entry, ...centers)} ${lane} H ${Math.max(entry, ...centers)}`,
    );
    row.forEach((child, childIndex) => {
      paths.push(`M ${centers[childIndex]} ${lane} V ${child.top - 2}`);
    });
    return paths;
  });
}
