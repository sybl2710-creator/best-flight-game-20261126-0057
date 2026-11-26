export const CONFIG = {
  worldSize: 4000,
  seaLevel: 0,
  runway: {
    x: 0,
    z: 200,
    y: 1.5,
    length: 600,
    width: 50,
    heading: 0 // aligned with Z axis
  },
  plane: {
    maxThrottle: 1.0,
    maxSpeed: 120, // knots / m/s scale
    stallSpeed: 25,
    liftCoeff: 0.4,
    dragCoeff: 2.5,
    weight: 1200,
    maxFuel: 100
  },
  colors: {
    sky: 0x87ceeb,
    horizon: 0xddeeff,
    sea: 0x1e6091,
    sand: 0xe9d8a6,
    grass: 0x52b788,
    forest: 0x2d6a4f,
    rock: 0x6c757d,
    runway: 0x343a40,
    runwayWhite: 0xf8f9fa,
    planeOrange: 0xff6b35,
    planeWhite: 0xffffff,
    ringCyan: 0x00f5d4,
    ringGold: 0xffd166,
    hudAmber: 0xffb703,
    hudCyan: 0x8ecae6
  }
};
