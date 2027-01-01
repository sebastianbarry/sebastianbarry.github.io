export const townArt = {
  sprites: {
    player: { path: '/art/town/player.png', sheet: [96, 128], frame: [32, 32], columns: 3, rows: 4 },
    guide: { path: '/art/town/guide.png', sheet: [96, 128], frame: [32, 32], columns: 3, rows: 4 },
    cobble: { path: '/art/town/cobble.png', size: [32, 32] },
    grass: { path: '/art/town/grass.png', size: [32, 32] },
    fountain: { path: '/art/town/fountain.png', size: [96, 80] },
    lamp: { path: '/art/town/lamp.png', size: [32, 64] },
    buildingA: { path: '/art/town/building-a.png', size: [128, 112] },
    buildingB: { path: '/art/town/building-b.png', size: [128, 112] },
    stallWork: { path: '/art/town/stall-work.png', size: [64, 64] },
    stallProjects: { path: '/art/town/stall-projects.png', size: [64, 64] },
    stallArt: { path: '/art/town/stall-art.png', size: [64, 64] },
    stallMusic: { path: '/art/town/stall-music.png', size: [64, 64] }
  },
  scene: {
    spawn: [0, 10],
    guide: [2, 10],
    fountain: [0, 0],
    buildings: [[-13.5, -16], [13.5, -16]],
    stalls: [[-6, -6], [6, -6], [-6, 6], [6, 6]],
    lamps: [[-10, -10], [10, -10], [-10, 10], [10, 10]]
  },
  lights: {
    lamps: [[-10, -10], [10, -10], [-10, 10], [10, 10]],
    windows: [[-13.5, -16], [13.5, -16]]
  }
} as const;
