// Southern end of the bridge, noted by eye in Street View (July 2024): red and white striped blocks between the two halves. No houses.
// s = metres along the line (dot-6/tim-x162.json), e = metres to the side, + = left, - = right. No picture is copied.
import { fence } from '../survey-kit.mjs';
export default {
  name: '', len: 351.28, reach: 45,
  line: [[21.155295,105.480883],[21.155448,105.480852],[21.155571,105.480856],[21.155678,105.480889],[21.155833,105.480973],[21.156714,105.481535],[21.157511,105.482073],[21.157981,105.482375],[21.158069,105.482391]],
  zone: [],
  drop: [],
  pave: [],
  rows: [],
  known: [],
  boxes: [
    ...Array.from({ length: 17 }, (_, i) => fence('barrier', 50 + i * 15, 65 + i * 15, 3.35)).flat(), ...fence('barrier', 322, 337, 3.35),],
  trees: { size: 1, gaps: [], rows: [] },
  plants: [],
  palms: [], clear: [], poles: [],
};
