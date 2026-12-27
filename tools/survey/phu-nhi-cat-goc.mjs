// Corners of Phố Lê Lợi and Đường Phú Nhi (December 2026): the corner house on the north side ended 1.4 m out on the pavement of Đường Phú Nhi and was 4 m too deep; the shed and the narrow house on the south corner are written in phu-nhi-dau.mjs, seen from Đường Phú Nhi. Read after pho-le-loi-2.mjs.
import V from './pho-le-loi-2.mjs';
export default {
  name: 'Phố Lê Lợi', len: 1391, reach: 30, line: V.line,
  drop: [[336, 341, -20, -8], [353.5, 358, -24, -8]], zone: [],
  rows: [{ e: -8.6, d: 7.6, list: [[335, 341.4, 4, '#c4c8cc', 'f', 'g', 'w', [['NHÀ THUỐC TÂM AN', 0.8, '#2f6a48', '#ffffff', 2.9], ['NHÀ THUỐC TÂM AN', 1.7, '#e0a040', '#3a5a2a', 3.8]], 0, { flank: ['w', '#b8bcc6'], low: '#4a6ab8' }]] }],
  known: [], boxes: [], trees: { size: 1, rows: [], gaps: [] },
};
