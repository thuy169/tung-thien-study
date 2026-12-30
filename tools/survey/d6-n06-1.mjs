// Lane n06, metres 1-73 of 258 (dot-6/tim-n06.json): from the bend of Ngõ 13 down to the crossing at 75; both sides, garden walls of laterite blocks and brick under old trees, houses behind them.
// Noted by eye in Street View (Google car, August 2023); no picture is copied. Places from the mapped outlines and sight lines, good to about 3 m. + = left (east), - = right (west). A last 1 = the look is a guess.
// From 75 to the end (Ngõ 25) Google has no picture: nothing is written there, the houses stay as the map tools put them.
import { wall, fence } from '../survey-kit.mjs';
const gate = (a, b, e, post = '#b8b0a0', leaf = '#5a5c5e', h = 2.3) => [[a, e, 0.22, 0.22, 0, h, post, 1], [b, e, 0.22, 0.22, 0, h, post, 1], ...fence('gate', a + 0.22, b - 0.22, e, { h: h - 0.3, col: leaf })];
export default {
  name: 'Ngõ n06', len: 86, reach: 14,
  line: [[21.127279, 105.500149], [21.127247, 105.500143], [21.12722, 105.500152], [21.12715, 105.500194], [21.126971, 105.500381], [21.126744, 105.50057], [21.126656, 105.500614]],
  zone: [[11, 72, 2.9, 14], [2, 73.4, -14, -2.9]],
  drop: [],
  rows: [
    { e: -5.6, d: 11, list: [[4, 11.8, 3, '#d9cfd4', ['g', '#8a5a50'], 'e', ['b', '#e6e2e4'], -1, ['p', '#a03a38', 1.6], { rail: 'posts' }]] },
    { e: -4, d: 6, list: [[12.2, 15, 1, '#cfd0cc', ['a', '#7a6a58'], ['c', '#5f7048'], 'n', -1, 0]] },
    { e: -8.4, d: 9, list: [[24.8, 33.8, 1, '#b8a890', ['t', '#8a4a38'], 'h', 'n', -1, 0]] },
    { e: -6.4, d: 10, list: [[34.4, 39.8, 2, '#d6d4cc', 'f', 'd', 'w', -1, 0, 1]] },
    { e: -9.6, d: 8, list: [[41, 48.4, 1, '#c9a878', ['m', '#a0584a'], 'h', 'n', -1, ['p', '#7f8486', 1.6]]] },
    { e: -7.6, d: 9, list: [[54, 64.6, 3, '#a8705c', ['r', '#7a4a40'], 'd', ['b', '#8a3f38'], -1, 0, { rail: 'posts' }]] },
    { e: -4.3, d: 9, list: [[67.3, 73, 1, '#d2d6dc', 'f', ['x', '#8f8478'], 'n', -1, 0, { top: 'posts' }]] },
    { e: 7.6, d: 8, list: [[27, 33, 1, '#c4b8a0', ['t', '#8a4a38'], 'h', 'n', -1, 0, 1]] },
    { e: 5.8, d: 7.6, list: [[59.6, 66.6, 2, '#9fb4cc', 'f', 'd', ['w', '#c8a868'], -1, 0]] },
    { e: 3.5, d: 8.4, list: [[69.2, 72, 3, '#a9abb0', 'f', ['x', '#b09c88'], ['w', '#5f7f8a'], -1, '#d8d6d0', { flank: 'n' }]] },
  ],
  known: [],
  boxes: [
    ...wall(4, 11.6, -3.6, 1.2, '#cfc6ae', '#b8ae98'), ...fence('bricks', 15.2, 18.6, -3.6, { h: 1.8, col: '#a0684f' }), ...gate(18.9, 21, -3.6, '#a58a6a', '#6a4a3a'), ...fence('blocks', 21.3, 44.6, -3.6, { h: 1.9 }),
    ...fence('bricks', 45, 54, -3.6, { h: 1.7, col: '#a5654c' }), ...gate(54.4, 59.4, -3.6, '#d8b878', '#8a6a4a', 2.5), ...wall(59.8, 66.8, -3.6, 1.2, '#d8cdb8', '#b8ae98'),
    ...fence('blocks', 11, 26.4, 3.5, { h: 2.1, col: '#6b5a4e' }), ...gate(26.8, 29.4, 3.5, '#d0c090', '#6a5a48'), ...fence('bricks', 29.8, 45.6, 3.5, { h: 1.9, col: '#7f6252' }), ...gate(46, 49, 3.5, '#d8d6d0', '#6a3a34', 2.5), [47.5, 3.5, 1.8, 0.3, 2.5, 2.7, '#a9a69c', 0], ...fence('bricks', 49.4, 59, 3.5, { h: 1.8, col: '#a0604a' }),
    ...fence('rail', 60, 66.6, 3.5, { h: 1.6, col: '#dfe0dc' }), ...gate(67, 69, 3.5, '#e2e2de', '#a9adb0'),
  ],
  plants: [[13, 6.4, 'xoai', 1], [18.6, 7, 'nhan', 1.1], [24, 5.8, 'nhan', 0.9], [35.6, 6.6, 'xoai', 1.1], [40.6, 7.4, 'nhan', 1.1], [45, 9, 'xacu', 0.8], [51.6, 6.4, 'nhan', 1.1], [56, 7, 'xoai', 1], [17, -7, 'nhan', 0.9], [22, -6.6, 'xoai', 0.9], [49.6, -5.6, 'chuoi', 1], [52, -6, 'chuoi', 1]],
  clear: [[0, 8, -9, 4], [2, 73, 2.6, 4], [2, 73, -4, -2.6]],
};
