// Lane at the foot of the dyke by the sports ground, noted by eye in Street View (September 2017): metres 0-65, looked on to 115. No pictures 119-181: nothing written there.
// The real lane lies about 3.5 m further left than the map; the places here follow the map. A lane to the right at metre 58-63 is not on the map: left open.
// s = metres along the line (dot-6/tim-x096.json), e = metres to the side, + = left, - = right. No picture is copied.
import { fence } from '../survey-kit.mjs';
export default {
  name: '', len: 181.36, reach: 45,
  line: [[21.155334,105.488958],[21.15523,105.489465],[21.155177,105.489804],[21.15513,105.490082],[21.155117,105.490102],[21.155093,105.49011],[21.155071,105.490099],[21.15475,105.490027],[21.154589,105.489997]],
  zone: [[0,118,-22.5,-2],[42,52.4,-36,-2],[0,118,2,30]],
  drop: [[42,52,-36,-15],[66,81,-24,-2]],
  pave: [],
  rows: [
    {"e":-17.8,"d":5,"list":[[35.8,40.8,3,"#e3d6b2","f",["d","#4a78a8"],["s","#4a78a8"],-1,0]]},
    {"e":-6.5,"d":14.5,"list":[[69.5,77.5,2,"#e4d8ba","f","d","b",-1,["p","#4f8a5e",1.8],0,{"flank":["w","#a3a49e"],"top":"posts"}]]},
  ],
  known: [
    [30,-1,1,"#a5a6a0",["a","#8a5a48"],"h","n",-1,["p","#8d8f8a",1.5]],
    [126,-1,1,"#a6a8a3",["m","#3f7a5a"],"d","w",-1,0],
  ],
  boxes: [
    ...fence('net', 3, 57, 5.6, { h: 3.2 }),
    [22,4.9,0.8,0.2,0.36,0.44,"#a7a59c",1], [32,4.9,0.8,0.2,0.36,0.44,"#a7a59c",1], [14,5.9,0.07,0.07,0,6.5,"#8f9498",1], [46,5.9,0.07,0.07,0,6.5,"#8f9498",1],
  ],
  trees: { size: 1, gaps: [], rows: [] },
  plants: [
    [5,-5.4,"xacu",1.1], [12,-5.8,"xacu",1], [19,-5.2,"nhan",1.1], [43,-6,"chuoi",1], [47.9,-6.8,"chuoi",0.88], [48,-5.8,"bui",1.1], [53.4,-6.3,"chuoi",0.95], [55.8,-6,"chuoi",1], [84,-6,"bui",1], [90,-6.5,"nhan",0.7], [97,-6,"bui",1], [8,4.4,"bang",0.45], [21.7,5.2,"bang",0.4], [30.6,4.2,"bang",0.5], [44.8,4.7,"bang",0.43], [56,4.4,"bang",0.45], [63,6,"nhan",0.6], [75.7,6.8,"keo",0.53], [83.6,5.8,"bui",0.66], [96.8,6.3,"nhan",0.57], [107,6,"keo",0.6],
  ],
  palms: [], clear: [], poles: [],
};
