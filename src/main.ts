/**
 * A* Algorithm Test Application
 * 콘솔에서 A* 알고리즘을 테스트합니다
 */

import { AStar, findPath, type Grid, type Position, type DirectionMode } from "./astar";

// ANSI 색상 코드
const Colors = {
  reset: "\x1b[0m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  white: "\x1b[37m",
  bgRed: "\x1b[41m",
  bgGreen: "\x1b[42m",
  bgYellow: "\x1b[43m",
  bgBlue: "\x1b[44m",
};

/**
 * 그리드를 콘솔에 출력
 */
function printGrid(
  grid: Grid,
  path: Position[] | null,
  start: Position,
  goal: Position
): void {
  const pathSet = new Set<string>();
  if (path) {
    for (const pos of path) {
      pathSet.add(`${pos.x},${pos.y}`);
    }
  }

  console.log("\n  " + Array.from({ length: grid[0].length }, (_, i) => i % 10).join(" "));
  console.log("  " + "-".repeat(grid[0].length * 2 - 1));

  for (let y = 0; y < grid.length; y++) {
    let row = `${y % 10}|`;
    for (let x = 0; x < grid[y].length; x++) {
      const key = `${x},${y}`;
      const isStart = start.x === x && start.y === y;
      const isGoal = goal.x === x && goal.y === y;
      const isPath = pathSet.has(key);
      const isWall = grid[y][x] === 1;

      if (isStart) {
        row += `${Colors.bgGreen}${Colors.white}S${Colors.reset} `;
      } else if (isGoal) {
        row += `${Colors.bgRed}${Colors.white}G${Colors.reset} `;
      } else if (isWall) {
        row += `${Colors.bgBlue}#${Colors.reset} `;
      } else if (isPath) {
        row += `${Colors.yellow}*${Colors.reset} `;
      } else {
        row += `. `;
      }
    }
    console.log(row);
  }
}

/**
 * 테스트 맵 생성
 */
function createTestMap(): Grid {
  // 0 = 이동 가능, 1 = 벽
  return [
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 0, 0, 0],
    [0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    [0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 1],
    [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  ];
}

/**
 * 미로 맵 생성
 */
function createMazeMap(): Grid {
  return [
    [0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
    [1, 1, 0, 1, 0, 1, 1, 1, 1, 0],
    [0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    [0, 1, 1, 1, 1, 1, 1, 0, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    [1, 1, 1, 1, 1, 1, 1, 0, 1, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 1, 1, 0],
  ];
}

/**
 * 테스트 실행
 */
function runTest(
  name: string,
  grid: Grid,
  start: Position,
  goal: Position,
  directions: DirectionMode
): void {
  console.log(`\n${"=".repeat(60)}`);
  console.log(`${Colors.cyan}테스트: ${name}${Colors.reset}`);
  console.log(`방향: ${directions === 4 ? "4방향 (상하좌우)" : "8방향 (대각선 포함)"}`);
  console.log(`시작: (${start.x}, ${start.y}) -> 목표: (${goal.x}, ${goal.y})`);
  console.log("=".repeat(60));

  const startTime = performance.now();
  const path = findPath(grid, start, goal, { directions });
  const endTime = performance.now();

  printGrid(grid, path, start, goal);

  if (path) {
    console.log(`\n${Colors.green}경로 발견!${Colors.reset}`);
    console.log(`경로 길이: ${path.length} 칸`);
    console.log(`소요 시간: ${(endTime - startTime).toFixed(3)} ms`);
    console.log(
      `경로: ${path.map((p) => `(${p.x},${p.y})`).join(" -> ")}`
    );
  } else {
    console.log(`\n${Colors.red}경로를 찾을 수 없습니다!${Colors.reset}`);
  }
}

/**
 * 4방향 vs 8방향 비교 테스트
 */
function runComparisonTest(
  grid: Grid,
  start: Position,
  goal: Position
): void {
  console.log(`\n${"=".repeat(60)}`);
  console.log(`${Colors.magenta}4방향 vs 8방향 비교 테스트${Colors.reset}`);
  console.log("=".repeat(60));

  // 4방향 테스트
  const start4 = performance.now();
  const path4 = findPath(grid, start, goal, { directions: 4 });
  const time4 = performance.now() - start4;

  // 8방향 테스트
  const start8 = performance.now();
  const path8 = findPath(grid, start, goal, { directions: 8 });
  const time8 = performance.now() - start8;

  console.log("\n[4방향 결과]");
  printGrid(grid, path4, start, goal);
  console.log(`경로 길이: ${path4?.length ?? "없음"} 칸, 소요 시간: ${time4.toFixed(3)} ms`);

  console.log("\n[8방향 결과]");
  printGrid(grid, path8, start, goal);
  console.log(`경로 길이: ${path8?.length ?? "없음"} 칸, 소요 시간: ${time8.toFixed(3)} ms`);

  if (path4 && path8) {
    console.log(`\n${Colors.yellow}분석:${Colors.reset}`);
    console.log(`8방향이 ${path4.length - path8.length} 칸 더 짧음`);
  }
}

/**
 * AStar 클래스 사용 예제
 */
function runClassExample(): void {
  console.log(`\n${"=".repeat(60)}`);
  console.log(`${Colors.cyan}AStar 클래스 사용 예제${Colors.reset}`);
  console.log("=".repeat(60));

  const grid: Grid = [
    [0, 0, 0, 0, 0],
    [0, 1, 1, 1, 0],
    [0, 0, 0, 1, 0],
    [0, 1, 0, 0, 0],
    [0, 0, 0, 0, 0],
  ];

  const astar = new AStar(grid, { directions: 8 });

  const start: Position = { x: 0, y: 0 };
  const goal: Position = { x: 4, y: 4 };

  console.log("\n초기 맵:");
  let path = astar.findPath(start, goal);
  printGrid(grid, path, start, goal);
  console.log(`경로: ${path?.map((p) => `(${p.x},${p.y})`).join(" -> ")}`);

  // 옵션 변경: 4방향으로
  astar.setOptions({ directions: 4 });
  console.log("\n4방향으로 변경 후:");
  path = astar.findPath(start, goal);
  printGrid(grid, path, start, goal);
  console.log(`경로: ${path?.map((p) => `(${p.x},${p.y})`).join(" -> ")}`);

  // 셀 수정: 장애물 추가
  astar.setCell({ x: 2, y: 2 }, 1);
  grid[2][2] = 1; // 출력용으로도 업데이트
  console.log("\n(2,2)에 벽 추가 후:");
  path = astar.findPath(start, goal);
  printGrid(grid, path, start, goal);
  console.log(`경로: ${path?.map((p) => `(${p.x},${p.y})`).join(" -> ")}`);
}

/**
 * 메인 함수
 */
function main(): void {
  // 커맨드 라인 인자 파싱
  const args = process.argv.slice(2);
  let directions: DirectionMode = 8; // 기본값

  for (const arg of args) {
    if (arg.startsWith("--directions=")) {
      const value = parseInt(arg.split("=")[1]);
      if (value === 4 || value === 8) {
        directions = value;
      }
    }
  }

  console.log(`${Colors.cyan}${"=".repeat(60)}${Colors.reset}`);
  console.log(`${Colors.cyan}       A* 알고리즘 테스트 프로그램${Colors.reset}`);
  console.log(`${Colors.cyan}${"=".repeat(60)}${Colors.reset}`);
  console.log(`\n기본 방향 모드: ${directions === 4 ? "4방향" : "8방향"}`);
  console.log(`\n범례: ${Colors.bgGreen}${Colors.white}S${Colors.reset}=시작, ${Colors.bgRed}${Colors.white}G${Colors.reset}=목표, ${Colors.bgBlue}#${Colors.reset}=벽, ${Colors.yellow}*${Colors.reset}=경로, .=빈칸`);

  // 테스트 1: 기본 맵
  const testMap = createTestMap();
  runTest(
    "기본 맵 테스트",
    testMap,
    { x: 0, y: 0 },
    { x: 14, y: 9 },
    directions
  );

  // 테스트 2: 미로 맵
  const mazeMap = createMazeMap();
  runTest(
    "미로 맵 테스트",
    mazeMap,
    { x: 0, y: 0 },
    { x: 9, y: 9 },
    directions
  );

  // 테스트 3: 4방향 vs 8방향 비교
  runComparisonTest(testMap, { x: 0, y: 0 }, { x: 14, y: 9 });

  // 테스트 4: AStar 클래스 사용 예제
  runClassExample();

  // 테스트 5: 경로 없는 경우
  console.log(`\n${"=".repeat(60)}`);
  console.log(`${Colors.cyan}테스트: 경로가 없는 경우${Colors.reset}`);
  console.log("=".repeat(60));
  const blockedMap: Grid = [
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [1, 1, 1, 1, 1],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
  ];
  runTest(
    "막힌 맵",
    blockedMap,
    { x: 0, y: 0 },
    { x: 4, y: 4 },
    directions
  );

  console.log(`\n${Colors.green}모든 테스트 완료!${Colors.reset}\n`);
}

main();
