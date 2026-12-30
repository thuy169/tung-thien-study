// Road without a name into the resettlement area Trung Hưng (dot-6/tim-x124.json, 225 m), metres 12-205, both sides, noted by eye in Street View (Google car, Aug 2023 and Sep 2024, and two visitors' pictures of Apr 2024); no picture is copied. s = metres along the line (it runs south-west), e = to the side, + = left, - = right.
// Four stops only (1, 113, 153, 193): a gravel track between a sports ground and a pond to about 100, a paved road with kerbs after that.
// EMPTY on purpose: left 12-112 (grass, sports ground), left 145-189 (scrub behind a blue sheet), right 12-205 (pond, field).
// A last 1 = the look is a guess: the visitor's picture at 113 gives no safe direction, so the house behind the sign boards may stand elsewhere.
import { lane, wall, gate, rails, along, line } from './d6-x00-yb-tim.mjs';
import { fence } from '../survey-kit.mjs';
export default lane('x124', {
zone: [[12, 112, 3, 26], [112, 126, 4, 12], [126, 136, 3, 26], [145, 189, 3, 26], [12, 205, -26, -3]], drop: [[113, 126, 11, 28]],
  houses: [[12.6, 12, 114, 125, 2, '#c9c9c4', 'f', ['a', '#4a4a4c'], ['w', '#7a8288'], -1, 0, 1]],
  known: [[191.4, 1, 3, '#4a4848', 'f', ['d', '#3a3836'], ['b', '#5a5856'], -1, 0], [198.4, 1, 3, '#d9d6cc', 'f', ['g', '#7a868c'], ['b', '#8fb0d8'], -1, 0]],
  boxes: [
    [55, 22, 34, 6, 0.02, 0.06, '#4f9a4a', 0], ...along(20, 88, (a, b) => fence('net', a, b, 15, { h: 3 })), [24, 6.6, 1, 0.06, 1, 2, '#d8a83a', 0],
    // two steel pylons of the power line on the right
    ...[34, 92].flatMap(s => [[s, -8, 0.7, 0.7, 0, 9, '#8f9498', 1], [s, -8, 0.4, 0.4, 9, 21, '#8f9498', 0], ...[14, 17, 20].map(y => [s, -8, 0.15, 3, y, y + 0.25, '#8f9498', 0])]),
    ...along(148, 166, (a, b) => fence('site', a, b, 5.4, { h: 1.2, col: '#3f7ac0' }), [[149.8, 154.4]]), [130, 7, 3, 1.6, 0, 0.5, '#a5a39c', 0],
  ],
  cut: [150],
  plants: [...line(22, 104, 11, 5.4, ['sau', 'bang'], 0.75), ...line(24, 104, 13, -5, ['bui', 'co2', 'bui'], 1), [136, 5.6, 'keo', 1], [144, 6, 'nhan', 1.2], [150, 7, 'xacu', 1.3], [157, 6.8, 'xacu', 1.4], [166, 6, 'nhan', 1.2], [176, 6, 'xacu', 1.1], [184, 6, 'nhan', 1], [193, 6.4, 'nhan', 0.9], [201, 6.4, 'xacu', 0.9], [147, -5.4, 'xacu', 1.4], [159, -5.4, 'xacu', 1.3], ...line(168, 204, 7, -5.6, ['bui', 'keo', 'nhan'], 1)],
});
