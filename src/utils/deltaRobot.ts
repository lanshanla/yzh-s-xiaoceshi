export type RobotParams = {
  R: number;
  r: number;
  L1: number;
  L2: number;
};

export type JointAngles = [number, number, number];

export type RobotPosition = {
  x: number;
  y: number;
  z: number;
};

export type Point3D = [number, number, number];

export type ForwardKinematicsResult = {
  position: RobotPosition;
  joints: {
    basePoints: Point3D[];
    elbowPoints: Point3D[];
    platformPoints: Point3D[];
  };
};

export type InverseKinematicsResult = {
  theta: JointAngles | null;
  reachable: boolean;
  message: string;
};

export type RobotPose = {
  basePoints: Point3D[];
  elbowPoints: Point3D[];
  platformPoints: Point3D[];
  centerPoint: Point3D;
  targetPoint?: Point3D;
};

const BASE_ANGLES = [0, 120, 240].map(deg => (deg * Math.PI) / 180);
const DEFAULT_POSITION_GUESS: Point3D = [0, 0, -0.55];
const DEFAULT_ANGLE_GUESS: JointAngles = [-20, -20, -20];
const EPSILON = 1e-4;

function degToRad(deg: number) {
  return (deg * Math.PI) / 180;
}

function radToDeg(rad: number) {
  return (rad * 180) / Math.PI;
}

function toPoint(position: RobotPosition): Point3D {
  return [position.x, position.y, position.z];
}

function vectorLength(vector: Point3D) {
  return Math.sqrt(vector[0] ** 2 + vector[1] ** 2 + vector[2] ** 2);
}

function addPoint(a: Point3D, b: Point3D): Point3D {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function subtractPoint(a: Point3D, b: Point3D): Point3D {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function maxAbs(values: number[]) {
  return Math.max(...values.map(value => Math.abs(value)));
}

function buildGeometry(params: RobotParams) {
  const basePoints = BASE_ANGLES.map(angle => [params.R * Math.cos(angle), params.R * Math.sin(angle), 0] as Point3D);
  const platformOffsets = BASE_ANGLES.map(
    angle => [params.r * Math.cos(angle), params.r * Math.sin(angle), 0] as Point3D
  );

  return { basePoints, platformOffsets };
}

function computeElbowPoints(params: RobotParams, theta: JointAngles) {
  const { basePoints } = buildGeometry(params);

  return basePoints.map((basePoint, index) => {
    const angle = BASE_ANGLES[index];
    const thetaRad = degToRad(theta[index]);

    return [
      basePoint[0] + params.L1 * Math.cos(thetaRad) * Math.cos(angle),
      basePoint[1] + params.L1 * Math.cos(thetaRad) * Math.sin(angle),
      params.L1 * Math.sin(thetaRad)
    ] as Point3D;
  });
}

function solveLinear3x3(matrix: number[][], vector: number[]) {
  const a = matrix.map((row, index) => [...row, vector[index]]);

  for (let pivot = 0; pivot < 3; pivot += 1) {
    let maxRow = pivot;
    for (let row = pivot + 1; row < 3; row += 1) {
      if (Math.abs(a[row][pivot]) > Math.abs(a[maxRow][pivot])) {
        maxRow = row;
      }
    }

    if (Math.abs(a[maxRow][pivot]) < 1e-12) {
      return null;
    }

    if (maxRow !== pivot) {
      [a[pivot], a[maxRow]] = [a[maxRow], a[pivot]];
    }

    const pivotValue = a[pivot][pivot];
    for (let column = pivot; column < 4; column += 1) {
      a[pivot][column] /= pivotValue;
    }

    for (let row = 0; row < 3; row += 1) {
      if (row === pivot) continue;
      const factor = a[row][pivot];
      for (let column = pivot; column < 4; column += 1) {
        a[row][column] -= factor * a[pivot][column];
      }
    }
  }

  return [a[0][3], a[1][3], a[2][3]];
}

function solveNewtonSystem(initialGuess: number[], equationBuilder: (values: number[]) => number[]) {
  let guess = [...initialGuess];

  for (let iteration = 0; iteration < 40; iteration += 1) {
    const residuals = equationBuilder(guess);
    if (!residuals.every(value => Number.isFinite(value))) {
      return null;
    }

    if (maxAbs(residuals) < 1e-6) {
      return guess;
    }

    const jacobian = [0, 1, 2].map(() => [0, 0, 0]);
    for (let column = 0; column < guess.length; column += 1) {
      const plusGuess = [...guess];
      plusGuess[column] += EPSILON;
      const plusResiduals = equationBuilder(plusGuess);

      const minusGuess = [...guess];
      minusGuess[column] -= EPSILON;
      const minusResiduals = equationBuilder(minusGuess);

      for (let row = 0; row < residuals.length; row += 1) {
        jacobian[row][column] = (plusResiduals[row] - minusResiduals[row]) / (2 * EPSILON);
      }
    }

    const delta = solveLinear3x3(
      jacobian,
      residuals.map(value => -value)
    );
    if (!delta) {
      return null;
    }

    guess = guess.map((value, index) => value + delta[index]);

    if (maxAbs(delta) < 1e-6) {
      const lastResiduals = equationBuilder(guess);
      return maxAbs(lastResiduals) < 1e-4 ? guess : null;
    }
  }

  const finalResiduals = equationBuilder(guess);
  return maxAbs(finalResiduals) < 1e-4 ? guess : null;
}

function normalizeAngles(theta: JointAngles): JointAngles {
  return theta.map(value => Math.round(value * 1000) / 1000) as JointAngles;
}

export function validateRobotParams(params: RobotParams) {
  if (Object.values(params).some(value => !Number.isFinite(value))) {
    return "参数里不能有空值或非法数字";
  }
  if (Object.values(params).some(value => value <= 0)) {
    return "R、r、L1、L2 都必须大于 0";
  }
  if (params.R <= params.r) {
    return "静平台半径 R 建议大于动平台半径 r";
  }

  return "";
}

export function forwardKinematics(params: RobotParams, theta: JointAngles): ForwardKinematicsResult | null {
  const errorMessage = validateRobotParams(params);
  if (errorMessage) return null;

  const { platformOffsets } = buildGeometry(params);
  const elbowPoints = computeElbowPoints(params, theta);

  const solution = solveNewtonSystem(DEFAULT_POSITION_GUESS, values => {
    const position = values as Point3D;

    return elbowPoints.map((elbowPoint, index) => {
      const platformPoint = addPoint(position, platformOffsets[index]);
      return vectorLength(subtractPoint(platformPoint, elbowPoint)) - params.L2;
    });
  });

  if (!solution) return null;

  const centerPoint = solution as Point3D;
  const platformPoints = platformOffsets.map(offset => addPoint(centerPoint, offset));
  const { basePoints } = buildGeometry(params);

  return {
    position: {
      x: centerPoint[0],
      y: centerPoint[1],
      z: centerPoint[2]
    },
    joints: {
      basePoints,
      elbowPoints,
      platformPoints
    }
  };
}

export function inverseKinematics(params: RobotParams, position: RobotPosition): InverseKinematicsResult {
  const errorMessage = validateRobotParams(params);
  if (errorMessage) {
    return {
      theta: null,
      reachable: false,
      message: errorMessage
    };
  }

  const targetPoint = toPoint(position);
  const solution = solveNewtonSystem(DEFAULT_ANGLE_GUESS, values => {
    const theta = values as JointAngles;
    const forward = forwardKinematics(params, theta);
    if (!forward) {
      return [999, 999, 999];
    }

    return [
      forward.position.x - targetPoint[0],
      forward.position.y - targetPoint[1],
      forward.position.z - targetPoint[2]
    ];
  });

  if (!solution) {
    return {
      theta: null,
      reachable: false,
      message: "这个目标坐标当前参数下不可达"
    };
  }

  const theta = normalizeAngles(solution as JointAngles);
  if (theta.some(value => value < -160 || value > 30)) {
    return {
      theta: null,
      reachable: false,
      message: "求出了角度，但已经超出当前演示范围"
    };
  }

  return {
    theta,
    reachable: true,
    message: "求解成功"
  };
}

export function buildRobotPose(params: RobotParams, theta: JointAngles, targetPoint?: RobotPosition): RobotPose | null {
  const forward = forwardKinematics(params, theta);
  if (!forward) return null;

  const centerPoint = toPoint(forward.position);

  return {
    basePoints: forward.joints.basePoints,
    elbowPoints: forward.joints.elbowPoints,
    platformPoints: forward.joints.platformPoints,
    centerPoint,
    targetPoint: targetPoint ? toPoint(targetPoint) : undefined
  };
}

export function formatAngleText(theta: JointAngles | null) {
  if (!theta) return "--";
  return theta.map(value => `${value.toFixed(2)}°`).join(" / ");
}

export function formatPositionText(position: RobotPosition | null) {
  if (!position) return "--";
  return `(${position.x.toFixed(3)}, ${position.y.toFixed(3)}, ${position.z.toFixed(3)})`;
}

export function toDisplayPosition(point: Point3D): RobotPosition {
  return {
    x: Number(point[0].toFixed(4)),
    y: Number(point[1].toFixed(4)),
    z: Number(point[2].toFixed(4))
  };
}

export function toRoundedAngles(theta: JointAngles): JointAngles {
  return theta.map(value => Number(radToDeg(degToRad(value)).toFixed(3))) as JointAngles;
}
