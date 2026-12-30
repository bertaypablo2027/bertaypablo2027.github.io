// Dibujos provisionales: cada letra es un píxel. Para cambiarlos basta con editar estas filas.
const COLORS = {
  h: '#4a2c1d', // pelo
  s: '#f2c09a', // piel
  y: '#ffd23f', // gafas de Berta
  k: '#2a1d33', // oscuro
  w: '#fff4d6', // pañuelo
  g: '#7fa88a', // camiseta de Berta
  r: '#b5522f', // camiseta de Pablo
  b: '#3b4a6b', // pantalón
  m: '#8a8f99', // marcadora
};

export const PABLO = [
  '....hhhhhh......',
  '..hhhhhhhhhh....',
  '..hhhhhhhhhh....',
  '..hhsssssshh....',
  '..hkkkkkkkkh....',
  '...skksskks.....',
  '...shhhhhhs.....',
  '...hhhsshhh.....',
  '....hhhhhh......',
  '..rrrrhhrrrr....',
  '.rrrrrrrrrrrr...',
  '.srrrrrrrrrrs...',
  '.s.rrrrrrrr.s...',
  '...bbbbbbbb.....',
  '...bbb..bbb.....',
  '...kkk..kkk.....',
];

// Berta se ve de espaldas, apuntando hacia arriba
export const BERTA = [
  '...........mm...',
  '....wwwwww.mm...',
  '...wwywwyww.m...',
  '..hwwwwwwwwhm...',
  '..hhhhhhhhhhm...',
  '..hhhhhhhhhhm...',
  '.yhhhhhhhhhhy...',
  '..hhhhhhhhhhs...',
  '...hhhhhhhhss...',
  '..ggghhhhgggs...',
  '.ggggggggggg....',
  '.sgggggggggg....',
  '.s.gggggggg.....',
  '...bbbbbbbb.....',
  '...bbb..bbb.....',
  '...kkk..kkk.....',
];

export function drawSprite(ctx, sprite, x, y) {
  const left = Math.round(x - 7);
  const top = Math.round(y - sprite.length / 2);
  sprite.forEach((row, j) => {
    [...row].forEach((pixel, i) => {
      if (pixel === '.') return;
      ctx.fillStyle = COLORS[pixel];
      ctx.fillRect(left + i, top + j, 1, 1);
    });
  });
}
