/**
 * A* Pathfinding Algorithm Module
 * 게임에서 사용할 수 있는 A* 길찾기 알고리즘
 */

/** 2D 좌표 */
export interface Position {
  x: number;
  y: number;
}

/** 방향 타입: 4방향 또는 8방향 */
export type DirectionMode = 4 | 8;

/** A* 옵션 */
export interface AStarOptions {
  /** 이동 방향 (4: 상하좌우, 8: 대각선 포함) */
  directions: DirectionMode;
  /** 대각선 이동 시 코너를 지나갈 수 있는지 여부 */
  allowDiagonalCornerCutting?: boolean;
}

/** 내부 노드 타입 */
interface Node {
  position: Position;
  g: number; // 시작점에서 현재 노드까지의 비용
  h: number; // 현재 노드에서 목표까지의 추정 비용 (휴리스틱)
  f: number; // g + h
  parent: Node | null;
}

/** 그리드 타입: 0 = 이동 가능, 1 = 벽/장애물 */
export type Grid = number[][];

/** 4방향 오프셋 */
const DIRECTIONS_4: Position[] = [
  { x: 0, y: -1 }, // 상
  { x: 1, y: 0 },  // 우
  { x: 0, y: 1 },  // 하
  { x: -1, y: 0 }, // 좌
];

/** 8방향 오프셋 (대각선 포함) */
const DIRECTIONS_8: Position[] = [
  { x: 0, y: -1 },  // 상
  { x: 1, y: -1 },  // 우상
  { x: 1, y: 0 },   // 우
  { x: 1, y: 1 },   // 우하
  { x: 0, y: 1 },   // 하
  { x: -1, y: 1 },  // 좌하
  { x: -1, y: 0 },  // 좌
  { x: -1, y: -1 }, // 좌상
];

/** 대각선 방향 인덱스 (8방향 배열에서) */
const DIAGONAL_INDICES = [1, 3, 5, 7];

/**
 * A* 길찾기 클래스
 */
export class AStar {
  private grid: Grid;
  private width: number;
  private height: number;
  private options: Required<AStarOptions>;

  constructor(grid: Grid, options: AStarOptions) {
    this.grid = grid;
    this.height = grid.length;
    this.width = grid[0]?.length ?? 0;
    this.options = {
      directions: options.directions,
      allowDiagonalCornerCutting: options.allowDiagonalCornerCutting ?? false,
    };
  }

  /**
   * 시작점에서 목표점까지의 경로를 찾습니다
   * @param start 시작 위치
   * @param goal 목표 위치
   * @returns 경로 (Position 배열) 또는 경로가 없으면 null
   */
  findPath(start: Position, goal: Position): Position[] | null {
    // 시작점이나 목표점이 유효하지 않으면 null 반환
    if (!this.isValid(start) || !this.isValid(goal)) {
      return null;
    }

    // 시작점이나 목표점이 벽이면 null 반환
    if (this.isBlocked(start) || this.isBlocked(goal)) {
      return null;
    }

    // 시작점과 목표점이 같으면 시작점만 반환
    if (start.x === goal.x && start.y === goal.y) {
      return [start];
    }

    const openList: Node[] = [];
    const closedSet = new Set<string>();

    const startNode: Node = {
      position: start,
      g: 0,
      h: this.heuristic(start, goal),
      f: 0,
      parent: null,
    };
    startNode.f = startNode.g + startNode.h;

    openList.push(startNode);

    while (openList.length > 0) {
      // f값이 가장 작은 노드 선택
      openList.sort((a, b) => a.f - b.f);
      const current = openList.shift()!;
      const currentKey = this.positionKey(current.position);

      // 이미 처리된 노드면 스킵
      if (closedSet.has(currentKey)) {
        continue;
      }

      // 목표 도달
      if (current.position.x === goal.x && current.position.y === goal.y) {
        return this.reconstructPath(current);
      }

      closedSet.add(currentKey);

      // 이웃 노드 탐색
      const neighbors = this.getNeighbors(current.position);

      for (const neighborPos of neighbors) {
        const neighborKey = this.positionKey(neighborPos);

        if (closedSet.has(neighborKey)) {
          continue;
        }

        // 대각선 이동 비용은 √2 (약 1.414)
        const isDiagonal =
          neighborPos.x !== current.position.x &&
          neighborPos.y !== current.position.y;
        const moveCost = isDiagonal ? 1.414 : 1;

        const g = current.g + moveCost;
        const h = this.heuristic(neighborPos, goal);
        const f = g + h;

        // openList에 이미 있는지 확인
        const existingIndex = openList.findIndex(
          (n) =>
            n.position.x === neighborPos.x && n.position.y === neighborPos.y
        );

        if (existingIndex !== -1) {
          // 이미 있으면 더 좋은 경로인 경우에만 업데이트
          if (g < openList[existingIndex].g) {
            openList[existingIndex].g = g;
            openList[existingIndex].f = f;
            openList[existingIndex].parent = current;
          }
        } else {
          // 새 노드 추가
          openList.push({
            position: neighborPos,
            g,
            h,
            f,
            parent: current,
          });
        }
      }
    }

    // 경로를 찾지 못함
    return null;
  }

  /**
   * 휴리스틱 함수: 8방향일 때는 옥타일 거리, 4방향일 때는 맨해튼 거리
   */
  private heuristic(a: Position, b: Position): number {
    const dx = Math.abs(a.x - b.x);
    const dy = Math.abs(a.y - b.y);

    if (this.options.directions === 8) {
      // 옥타일 거리 (대각선 이동 고려)
      return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
    } else {
      // 맨해튼 거리
      return dx + dy;
    }
  }

  /**
   * 이웃 노드 가져오기
   */
  private getNeighbors(pos: Position): Position[] {
    const directions =
      this.options.directions === 8 ? DIRECTIONS_8 : DIRECTIONS_4;
    const neighbors: Position[] = [];

    for (let i = 0; i < directions.length; i++) {
      const dir = directions[i];
      const newPos: Position = {
        x: pos.x + dir.x,
        y: pos.y + dir.y,
      };

      if (!this.isValid(newPos) || this.isBlocked(newPos)) {
        continue;
      }

      // 8방향일 때 대각선 이동 코너 체크
      if (this.options.directions === 8 && DIAGONAL_INDICES.includes(i)) {
        if (!this.options.allowDiagonalCornerCutting) {
          // 대각선 이동 시 인접한 두 칸이 모두 이동 가능해야 함
          const adjacent1: Position = { x: pos.x + dir.x, y: pos.y };
          const adjacent2: Position = { x: pos.x, y: pos.y + dir.y };

          if (this.isBlocked(adjacent1) || this.isBlocked(adjacent2)) {
            continue;
          }
        }
      }

      neighbors.push(newPos);
    }

    return neighbors;
  }

  /**
   * 위치가 그리드 내에 있는지 확인
   */
  private isValid(pos: Position): boolean {
    return pos.x >= 0 && pos.x < this.width && pos.y >= 0 && pos.y < this.height;
  }

  /**
   * 위치가 막혀있는지 확인 (벽 또는 장애물)
   */
  private isBlocked(pos: Position): boolean {
    if (!this.isValid(pos)) return true;
    return this.grid[pos.y][pos.x] !== 0;
  }

  /**
   * Position을 문자열 키로 변환
   */
  private positionKey(pos: Position): string {
    return `${pos.x},${pos.y}`;
  }

  /**
   * 노드에서 역추적하여 경로 재구성
   */
  private reconstructPath(node: Node): Position[] {
    const path: Position[] = [];
    let current: Node | null = node;

    while (current !== null) {
      path.unshift(current.position);
      current = current.parent;
    }

    return path;
  }

  /**
   * 그리드 업데이트
   */
  setGrid(grid: Grid): void {
    this.grid = grid;
    this.height = grid.length;
    this.width = grid[0]?.length ?? 0;
  }

  /**
   * 특정 셀 업데이트
   */
  setCell(pos: Position, value: number): void {
    if (this.isValid(pos)) {
      this.grid[pos.y][pos.x] = value;
    }
  }

  /**
   * 옵션 업데이트
   */
  setOptions(options: Partial<AStarOptions>): void {
    if (options.directions !== undefined) {
      this.options.directions = options.directions;
    }
    if (options.allowDiagonalCornerCutting !== undefined) {
      this.options.allowDiagonalCornerCutting = options.allowDiagonalCornerCutting;
    }
  }
}

/**
 * 간편하게 경로를 찾는 함수
 */
export function findPath(
  grid: Grid,
  start: Position,
  goal: Position,
  options: AStarOptions = { directions: 4 }
): Position[] | null {
  const astar = new AStar(grid, options);
  return astar.findPath(start, goal);
}
