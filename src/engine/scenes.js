// ═══════════════════════════════════════════════════════════════════
//  Сцени - всяка е набор от параметри, между които светът плавно прелива.
//  Цветове: hex низове; вектори: [x,y,z]; останалото: числа 0..1 или единици.
// ═══════════════════════════════════════════════════════════════════

const BASE = {
  // небе
  skyTop: '#16244a', skyHorizon: '#e8a36a', skyBottom: '#2a2f45',
  sunDir: [0.6, 0.12, -1], sunColor: '#ffcf8a', sunSize: 1, stars: 0, haze: 0.00035,
  // мъгла (морето)
  fogY: 0, fogColor: '#b9b2b4', fogDeep: '#4e5068', fogVein: 0.05, veinColor: '#7fffd4', fogOpacity: 1, fogSpeed: 1,
  // облаци
  cloudColor: '#ffe2c4', cloudOpacity: 0.85, cloudSpeed: 0,
  // светлини
  ambColor: '#8090b0', ambInt: 0.9, sunInt: 1.6,
  // цитадела
  cPos: [-220, 330, -720], cScale: 170, cGlow: 0.7, cDecay: 0.4, cTilt: 0, cVein: '#6fd6ff', cBase: '#bcd8f0',
  cOpacity: 1, cPulse: 1, cSpin: 0.02,
  // светове
  towerOn: 1, railOn: 0, forestOn: 0, earthOn: 0, stationOn: 0, othersOn: 0,
  // пещера (вътрешността на звяра)
  caveOn: 0, caveC: [0, 380, -160], caveScale: [420, 260, 420], caveBase: '#1a0f24', caveVein: '#5fd4ff', caveGlow: 0.8,
  latticeOn: 0, stringsOn: 0, latticeColor: '#ffd98a',
  // частици
  pColor: '#ffffff', pSize: 2.2, pOpacity: 0.35, pVel: [3, 6, 0], pSpread: 500,
  // светкавици
  lightning: 0,
  // камера
  camPos: [70, 95, 170], camTarget: [-20, 120, -120], camDrift: 12, camOrbit: 0, fov: 55, shake: 0,
  // пост
  bloom: 0.8, exposure: 0.92
}

const P = (over) => ({ ...BASE, ...over })

const fogDeepScene = {
  skyTop: '#1c3a36', skyHorizon: '#4f7a70', skyBottom: '#0c1a18', sunSize: 0, haze: 0.0026,
  fogY: 340, fogColor: '#9cc8b8', fogDeep: '#2c5248', fogVein: 1, veinColor: '#6effc2', fogSpeed: 0.4,
  cloudOpacity: 0, ambColor: '#78b8a4', ambInt: 1.0, sunInt: 0.3,
  cOpacity: 0, towerOn: 0, stringsOn: 0.4, caveC: [0, 170, -120],
  pColor: '#c8ffe8', pSize: 3.4, pOpacity: 0.8, pVel: [0, 8, 0], pSpread: 380,
  camPos: [0, 150, 160], camTarget: [0, 190, -120], camDrift: 18, bloom: 1.25, exposure: 1.0
}

const caveScene = {
  caveOn: 1, cOpacity: 0, towerOn: 0, cloudOpacity: 0, fogOpacity: 0, caveBase: '#120818', caveVein: '#4fc8f0',
  haze: 0.0011, skyHorizon: '#140a1c', skyTop: '#05030a', skyBottom: '#05030a',
  ambColor: '#5a6aa0', ambInt: 0.5, sunInt: 0.2,
  pColor: '#8fe6ff', pSize: 3, pOpacity: 0.7, pVel: [0, 4, 2], pSpread: 340,
  camPos: [0, 360, 60], camTarget: [0, 390, -160], camDrift: 10, bloom: 1.3, exposure: 1.05
}

const greenWorld = {
  skyTop: '#c8e4d4', skyHorizon: '#8cbf9c', skyBottom: '#1f3a28', sunSize: 0, haze: 0.0014,
  fogY: 0, fogColor: '#e8f8ee', fogDeep: '#a8ccb8', fogVein: 0.45, veinColor: '#9dffcb', fogSpeed: 0.3,
  cloudOpacity: 0, ambColor: '#bff0c8', ambInt: 1.25, sunDir: [0.2, 1, -0.4], sunColor: '#fff6d8', sunInt: 1.2,
  cOpacity: 0, towerOn: 0, forestOn: 1,
  pColor: '#fff7c2', pSize: 3.2, pOpacity: 0.75, pVel: [2, 1.5, 0], pSpread: 360,
  camPos: [0, -95, 170], camTarget: [-40, -70, -200], camDrift: 14, bloom: 1.0, exposure: 1.08
}

const stormScene = {
  skyTop: '#07060f', skyHorizon: '#3a2350', skyBottom: '#120c1c', sunDir: [0, -1, 0], sunSize: 0, haze: 0.0011,
  fogColor: '#6e6680', fogDeep: '#2a2638', fogVein: 0.1, veinColor: '#b08cff', fogSpeed: 2.5,
  cloudColor: '#4a3f63', cloudOpacity: 0.9, cloudSpeed: 18,
  ambColor: '#5a4c80', ambInt: 0.7, sunInt: 0.25,
  cPos: [0, 360, -380], cScale: 220, cGlow: 1.3, cVein: '#9fd8ff', cTilt: 0.12, cDecay: 0.6,
  towerOn: 0, lightning: 1,
  pColor: '#c8d4ff', pSize: 1.8, pOpacity: 0.55, pVel: [-25, -160, 10], pSpread: 420,
  camPos: [180, 250, 260], camTarget: [0, 330, -320], camDrift: 22, shake: 0.4, bloom: 1.15, exposure: 1.0
}

export const SCENES = {
  title: P({
    skyTop: '#0a1230', skyHorizon: '#e07a52', skyBottom: '#2a2034', sunDir: [0.9, 0.05, -0.6], sunColor: '#ff9a5a',
    fogColor: '#a8888a', fogDeep: '#2e2a40', cloudOpacity: 0.7,
    cPos: [0, 230, 0], cScale: 210, cGlow: 1.0, cDecay: 0.35, cloudColor: '#d89a88',
    camPos: [560, 260, 420], camTarget: [0, 240, 0], camOrbit: 0.03, camDrift: 0, towerOn: 1,
    pColor: '#ffe9c8', pOpacity: 0.3, bloom: 1.0, exposure: 1.05
  }),
  title_low: P({
    skyTop: '#0b1230', skyHorizon: '#c97a6a', skyBottom: '#2a2238', sunDir: [0.9, 0.02, -0.6], sunColor: '#ff9a6a',
    cPos: [0, 260, 0], cScale: 210, cGlow: 0.9, cloudColor: '#d8a090', stars: 0.4,
    camPos: [620, 160, 380], camTarget: [0, 250, 0], camOrbit: 0.02, camDrift: 0,
    bloom: 1.0
  }),
  tower_dawn: P({}),
  citadel_approach: P({
    skyTop: '#101a35', skyHorizon: '#a86d5a', skyBottom: '#252235', sunColor: '#ff9c6a', sunInt: 0.8, ambInt: 0.6,
    cPos: [0, 320, -120], cScale: 240, cGlow: 0.95, cloudColor: '#c49a8a',
    camPos: [80, 78, 120], camTarget: [0, 260, -120], camDrift: 8, bloom: 1.0, exposure: 0.95
  }),
  cistern: P({
    ...caveScene,
    caveBase: '#0b1416', caveVein: '#3e7a80', caveGlow: 0.35, caveScale: [180, 90, 260],
    pColor: '#9fd0d8', pVel: [0, -30, 0], pOpacity: 0.45, pSize: 2,
    bloom: 0.7, exposure: 0.95
  }),
  sky_flight: P({
    skyTop: '#1d3c78', skyHorizon: '#b8d4f0', skyBottom: '#6c86a8', sunDir: [0.4, 0.5, -1], sunColor: '#fff0d0',
    cloudColor: '#ffffff', cloudSpeed: 120, cloudOpacity: 0.9,
    cPos: [0, 470, -240], cScale: 240, cGlow: 0.8, towerOn: 0,
    pColor: '#ffffff', pVel: [0, -40, 90], pOpacity: 0.4,
    camPos: [40, 220, 120], camTarget: [0, 420, -220], camDrift: 16, shake: 0.25, bloom: 0.9
  }),
  falling: P({
    skyTop: '#1d2e58', skyHorizon: '#c4c8d8', skyBottom: '#9aa0b4', sunColor: '#fff0d0',
    cloudColor: '#f4f2ff', cloudSpeed: 0, cPos: [0, 900, -60], cScale: 240, towerOn: 0,
    pColor: '#ffffff', pVel: [0, 260, 0], pOpacity: 0.6, pSize: 1.6,
    camPos: [0, 140, 40], camTarget: [0, 0, -60], camDrift: 20, shake: 0.6, fov: 70, bloom: 0.9
  }),
  fog_hand: P({
    fogY: 70, fogVein: 0.7, veinColor: '#88ffd0', fogSpeed: 3, cPos: [-60, 340, -300], cScale: 230,
    skyTop: '#132042', skyHorizon: '#b27f6a',
    camPos: [80, 105, 170], camTarget: [-20, 190, -200], shake: 0.3, bloom: 1.1
  }),
  night_flight: P({
    skyTop: '#03050f', skyHorizon: '#1d2a50', skyBottom: '#0a0e1c', sunDir: [-0.4, 0.35, -1], sunColor: '#c8d8ff', sunSize: 0.6,
    stars: 1, fogColor: '#4a5068', fogDeep: '#1c2030', cloudColor: '#4b5a80', cloudOpacity: 0.7, cloudSpeed: 40,
    ambColor: '#405078', ambInt: 0.6, sunInt: 0.5,
    cPos: [-150, 420, -700], cScale: 230, cGlow: 1.2, towerOn: 0,
    pOpacity: 0.2, camPos: [60, 230, 140], camTarget: [-80, 300, -400], camDrift: 14, bloom: 1.2
  }),
  storm_night: P({ ...stormScene, cPos: [-80, 420, -500], lightning: 0.7 }),
  storm: P({ ...stormScene }),
  inside: P({ ...caveScene }),
  inside_alarm: P({ ...caveScene, caveVein: '#ff5a6a', caveBase: '#2a0a14', pColor: '#ff9aa8', shake: 0.5 }),
  underbelly: P({
    skyTop: '#050812', skyHorizon: '#2a3050', skyBottom: '#0a0e1c', sunSize: 0, stars: 0.8,
    fogColor: '#3c4258', fogDeep: '#161a28', cloudColor: '#3a4468', cloudOpacity: 0.6,
    ambColor: '#405078', ambInt: 0.6, sunInt: 0.3,
    cPos: [0, 400, -80], cScale: 240, cGlow: 1.4, towerOn: 0,
    camPos: [120, 250, 160], camTarget: [0, 420, -80], camDrift: 10, bloom: 1.3
  }),
  rust_rail: P({
    skyTop: '#1a1428', skyHorizon: '#d06a3a', skyBottom: '#3a2620', sunDir: [-1, 0.06, -0.3], sunColor: '#ff7a3a',
    fogColor: '#c8b4a4', fogDeep: '#6a5a58', cloudColor: '#c08060', cloudOpacity: 0.6,
    ambColor: '#a07060', sunInt: 1.2, towerOn: 0, railOn: 1,
    cPos: [400, 520, -1400], cScale: 200,
    pColor: '#ffb070', pOpacity: 0.35, pVel: [-30, 10, 0],
    camPos: [-40, 92, 190], camTarget: [80, 70, -120], camDrift: 10, bloom: 0.9
  }),
  green_peek: P({
    skyTop: '#141a28', skyHorizon: '#8a6a50', skyBottom: '#28302a', sunDir: [-1, 0.06, -0.3], sunColor: '#ffb070',
    fogColor: '#b8d8c4', fogDeep: '#4a6a58', fogVein: 0.9, veinColor: '#7dffb0', towerOn: 0, railOn: 1,
    cloudOpacity: 0.3, cPos: [400, 520, -1400], cScale: 200,
    pColor: '#b8ffd8', pSize: 3, pOpacity: 0.6, pVel: [0, 10, 0],
    camPos: [-40, 96, 190], camTarget: [40, 20, -160], camDrift: 12, bloom: 1.2
  }),
  fog_deep: P({ ...fogDeepScene }),
  fog_mother: P({ ...fogDeepScene, veinColor: '#d08cff', fogColor: '#b8a4d8', fogDeep: '#3a2c58', skyHorizon: '#6a5490', skyTop: '#2a1e44', skyBottom: '#140c22', ambColor: '#a88cd8', pColor: '#f0d8ff', bloom: 1.5 }),
  fog_rise: P({
    ...stormScene, fogY: 260, fogVein: 0.9, veinColor: '#7dffb0', fogColor: '#9a96a8', fogSpeed: 4,
    cPos: [0, 520, -280], cScale: 230, camPos: [120, 300, 220], camTarget: [0, 460, -260], shake: 0.6
  }),
  green_world: P({ ...greenWorld }),
  veins: P({
    ...caveScene, caveScale: [150, 120, 900], caveVein: '#7ad8ff', caveBase: '#1a0c20', stringsOn: 1,
    camPos: [0, 360, 200], camTarget: [0, 380, -300], camDrift: 6
  }),
  garden: P({
    skyTop: '#1a2a5a', skyHorizon: '#ffb47a', skyBottom: '#c08a8a', sunDir: [-0.8, 0.08, -1], sunColor: '#ffc080', sunSize: 1.2,
    fogY: -40, cloudColor: '#ffd0b0', cloudOpacity: 0.95,
    cPos: [0, 90, 0], cScale: 280, cGlow: 0.7, towerOn: 0,
    camPos: [140, 320, 260], camTarget: [-260, 260, -500], camDrift: 10, pColor: '#ffe8c8', pOpacity: 0.25, bloom: 1.0
  }),
  garden_night: P({
    skyTop: '#04061a', skyHorizon: '#25305a', skyBottom: '#141a2a', sunDir: [-0.5, 0.3, -1], sunColor: '#d8e4ff', sunSize: 0.5, stars: 1,
    fogY: -40, fogColor: '#4a5270', fogDeep: '#1a1e2e', cloudColor: '#5a6a98', cloudOpacity: 0.7,
    ambColor: '#4a5a90', ambInt: 0.6, sunInt: 0.4,
    cPos: [0, 90, 0], cScale: 280, cGlow: 1.2, towerOn: 0,
    camPos: [140, 320, 260], camTarget: [-260, 280, -500], camDrift: 10, pColor: '#c8d8ff', pOpacity: 0.3, bloom: 1.2
  }),
  archive: P({ ...caveScene, caveBase: '#08101c', caveVein: '#8fd8ff', caveGlow: 0.65, caveScale: [300, 200, 300], pColor: '#e0f8ff', pVel: [0, 2, 0], pSize: 3.6 }),
  heart: P({ ...caveScene, caveScale: [520, 360, 520], caveVein: '#6fd0ff', caveBase: '#1c0a22', latticeOn: 1, lightning: 0.35, camPos: [0, 330, 140], camTarget: [0, 420, -200] }),
  heart_bright: P({ ...caveScene, caveScale: [520, 360, 520], caveVein: '#ffd98a', caveBase: '#241608', latticeOn: 1, latticeColor: '#fff2c8', caveGlow: 1.3, pColor: '#ffe8a8', camPos: [0, 340, 120], camTarget: [0, 420, -200], bloom: 1.6 }),
  heart_red: P({ ...caveScene, caveScale: [520, 360, 520], caveVein: '#ff5a4a', caveBase: '#2a0808', latticeOn: 1, latticeColor: '#ff9a7a', pColor: '#ffb08a', pVel: [10, 30, 0], shake: 1.2, lightning: 0.6, camPos: [40, 320, 140], camTarget: [0, 400, -200] }),
  heart_green: P({ ...caveScene, caveScale: [520, 360, 520], caveVein: '#7dffb0', caveBase: '#0a1c12', latticeOn: 1, latticeColor: '#c8ffe0', pColor: '#c8ffe0', caveGlow: 1.2, camPos: [0, 330, 140], camTarget: [0, 420, -200], bloom: 1.5 }),
  climax: P({ ...stormScene, cTilt: 0.22, cGlow: 1.6, cScale: 240, cPos: [0, 380, -300], camOrbit: 0.05, camDrift: 0, camPos: [340, 300, 300], camTarget: [0, 360, -300], shake: 0.7, lightning: 1.6, bloom: 1.3 }),
  ascent: P({
    skyTop: '#02030a', skyHorizon: '#3a4c8a', skyBottom: '#c8c0d8', sunDir: [0.6, 0.2, -1], sunColor: '#ffffff', sunSize: 1.4, stars: 0.6,
    fogY: -600, fogColor: '#e0dcf0', cloudColor: '#d8d4f0', cloudOpacity: 0.5,
    cPos: [0, 420, -260], cScale: 230, cGlow: 1.4, towerOn: 0,
    pColor: '#ffffff', pVel: [0, -120, 0], pOpacity: 0.5,
    camPos: [180, 380, 220], camTarget: [0, 470, -260], camDrift: 12, shake: 0.5, bloom: 1.2
  }),
  zenith: P({
    skyTop: '#000000', skyHorizon: '#0a1430', skyBottom: '#000000', sunDir: [1, 0.3, -0.4], sunColor: '#ffffff', sunSize: 2.2, stars: 1, haze: 0.00002,
    fogOpacity: 0, cloudOpacity: 0, earthOn: 1, stationOn: 1, towerOn: 0,
    ambColor: '#405080', ambInt: 0.5, sunInt: 2.2,
    cPos: [-120, 380, -200], cScale: 200, cGlow: 1.3, cDecay: 0.8,
    pOpacity: 0, camPos: [220, 440, 320], camTarget: [0, 360, -300], camDrift: 14, bloom: 1.3, exposure: 1.1
  }),
  // ── финали ──
  end_freewind: P({
    skyTop: '#1a3a7a', skyHorizon: '#ffb070', skyBottom: '#8a6a70', sunDir: [0.5, 0.12, -1], sunColor: '#ffd890', sunSize: 1.4, haze: 0.00018,
    fogColor: '#e8c8b0', fogDeep: '#6a5a70', fogVein: 0.7, veinColor: '#a0ffc8', cloudColor: '#ffd0a8', cloudOpacity: 0.7,
    cPos: [0, 760, -900], cScale: 300, cGlow: 2.0, cDecay: 0, cSpin: 0.05, towerOn: 0,
    pColor: '#fff4d0', pOpacity: 0.5, pVel: [0, 14, 0],
    camPos: [0, 160, 320], camTarget: [0, 560, -900], camDrift: 16, bloom: 1.2, exposure: 0.95
  }),
  end_chorus: P({
    skyTop: '#1c2a6a', skyHorizon: '#ffb4c8', skyBottom: '#c89ab0', sunDir: [0.2, 0.1, -1], sunColor: '#ffe0d0', sunSize: 1.6, haze: 0.00012,
    fogColor: '#f0d8e4', fogDeep: '#7a5a80', fogVein: 0.9, veinColor: '#ffd1f0', cloudColor: '#ffd8e8', cloudOpacity: 0.55,
    cPos: [0, 420, -500], cScale: 240, cGlow: 2.2, cDecay: 0, cVein: '#ffe0f4', cSpin: 0.04, towerOn: 0, othersOn: 1,
    pColor: '#fff0f8', pOpacity: 0.55, pVel: [0, 16, 0],
    camPos: [220, 220, 520], camTarget: [0, 520, -900], camOrbit: 0.025, camDrift: 0, bloom: 1.5, exposure: 1.0
  }),
  end_root: P({
    skyTop: '#2a1e4a', skyHorizon: '#ff9a7a', skyBottom: '#5a4a6a', sunDir: [-0.7, 0.02, -1], sunColor: '#ff9060',
    fogVein: 1, veinColor: '#7dffb0', fogColor: '#f0e8f0', fogSpeed: 0.6,
    cPos: [0, 60, -400], cScale: 260, cGlow: 1.4, cVein: '#9dffcb', cDecay: 0.2, towerOn: 0,
    pColor: '#c8ffe0', pOpacity: 0.6, pVel: [0, 12, 0], pSize: 3,
    camPos: [260, 160, 300], camTarget: [0, 120, -400], camDrift: 14, bloom: 1.4
  }),
  end_zenith: P({
    skyTop: '#000000', skyHorizon: '#0a1430', skyBottom: '#000000', sunDir: [1, 0.35, -0.3], sunColor: '#ffffff', sunSize: 2, stars: 1, haze: 0.00002,
    fogOpacity: 0, cloudOpacity: 0, earthOn: 1, stationOn: 1, towerOn: 0,
    cPos: [100, 500, -500], cScale: 200, cGlow: 1.8, ambInt: 0.5, sunInt: 2.2,
    pOpacity: 0, camPos: [-260, 420, 380], camTarget: [0, 300, -600], camOrbit: 0.02, camDrift: 0, bloom: 1.3, exposure: 1.0
  }),
  end_beneath: P({ ...greenWorld, camPos: [60, -110, 200], camTarget: [-60, -60, -260], camOrbit: 0, bloom: 1.1 }),
  end_matron: P({
    skyTop: '#05030f', skyHorizon: '#3a2050', skyBottom: '#140a1e', sunDir: [0, 0.4, -1], sunColor: '#c8b4ff', sunSize: 0.8, stars: 1,
    fogColor: '#4a3e60', fogDeep: '#1a1428', cloudColor: '#5a4a80', cloudOpacity: 0.6,
    cPos: [0, 300, -300], cScale: 250, cGlow: 1.7, cVein: '#d0a8ff', cDecay: 0.7, towerOn: 1,
    ambColor: '#5a4a90', ambInt: 0.5, sunInt: 0.4,
    camPos: [80, 80, 200], camTarget: [0, 300, -300], camDrift: 8, bloom: 1.4
  }),
  end_fall: P({
    skyTop: '#120808', skyHorizon: '#ff6a2a', skyBottom: '#3a1a10', sunDir: [0, -0.2, -1], sunColor: '#ff7030', sunSize: 0.4,
    fogColor: '#7a5a50', fogDeep: '#2a1a18', cloudColor: '#5a3020', cloudOpacity: 0.8,
    cPos: [100, 60, -500], cScale: 280, cGlow: 1.0, cTilt: 0.55, cDecay: 1, cVein: '#ff9a5a', towerOn: 0, railOn: 1,
    ambColor: '#a05030', ambInt: 0.7,
    pColor: '#ffb060', pVel: [8, 40, 0], pOpacity: 0.9, pSize: 3,
    camPos: [-160, 60, 260], camTarget: [100, 80, -500], camDrift: 10, shake: 0.3, bloom: 1.5
  }),
  end_silence: P({
    skyTop: '#1a1c24', skyHorizon: '#6a6a78', skyBottom: '#2a2a32', sunDir: [0.6, 0.05, -1], sunColor: '#b0b0c0', sunSize: 0.3,
    fogColor: '#a8a8b0', fogDeep: '#5a5a66', cloudColor: '#8a8a98', cPos: [-500, 380, -1300], cScale: 160,
    camPos: [40, 92, 110], camTarget: [-200, 200, -800], camDrift: 6, pOpacity: 0.2, bloom: 0.6, exposure: 0.9
  }),
  end_mother: P({ ...fogDeepScene, veinColor: '#e0a0ff', fogColor: '#d8c4f0', fogDeep: '#5a3c80', skyHorizon: '#9a7cc8', skyTop: '#3a2a5a', skyBottom: '#1a1030', ambColor: '#e0c8ff', pColor: '#ffffff', pOpacity: 0.95, camOrbit: 0.04, camDrift: 0, bloom: 1.8, exposure: 1.1 }),
  end_lost: P({ ...fogDeepScene, stringsOn: 0.4, skyTop: '#2a2c30', skyHorizon: '#3a3c40', skyBottom: '#1a1c20', fogColor: '#4a4c50', fogDeep: '#2a2c30', fogVein: 0.15, veinColor: '#8a9aa0', ambInt: 0.4, pColor: '#8a8c90', pVel: [0, -4, 0], bloom: 0.5, exposure: 0.8 })
}

export const ENDING_SCENE = {
  chorus: 'end_chorus', freewind: 'end_freewind', root: 'end_root', zenith: 'end_zenith', beneath: 'end_beneath',
  matron: 'end_matron', fall: 'end_fall', silence: 'end_silence', mother: 'end_mother', lost: 'end_lost'
}
