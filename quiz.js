/* 내 안의 독립운동가 — 성향 테스트 문항과 매칭 로직
 * 6개 축: OPS(의열·무장) FUND(자금·연락) VOICE(기록·언론) LEARN(교육·계몽) WORLD(해외·외교) CARE(의료·돌봄·노동)
 */

const QUESTIONS = [
  {
    id: 'q1',
    scene: '1919년 3월 1일, 오후 두 시.',
    title: '거리에서 만세 소리가 들려온다. 당신이 가장 먼저 하는 일은?',
    options: [
      { text: '문을 박차고 나가 사람들 앞에 선다.', w: { OPS: 3, CARE: 1 } },
      { text: '이 소식이 전국에 퍼질 방법부터 찾는다.', w: { VOICE: 3, LEARN: 1 } },
      { text: '다친 사람이 있는지부터 살핀다.', w: { CARE: 3, FUND: 1 } },
      { text: '국경 밖에 이 일을 알릴 수 있는 사람을 떠올린다.', w: { WORLD: 3, FUND: 1 } }
    ]
  },
  {
    id: 'q2',
    scene: '1920년, 겨울.',
    title: '함께 일할 동지를 고른다면 당신이 가장 먼저 찾는 사람은?',
    options: [
      { text: '총을 다뤄본 사람. 말보다 손이 빠른 쪽.', w: { OPS: 3, WORLD: 1 } },
      { text: '돈과 사람을 움직일 줄 아는 사람.', w: { FUND: 3, WORLD: 1 } },
      { text: '글을 쓸 줄 아는 사람. 인쇄기를 돌릴 사람.', w: { VOICE: 3, LEARN: 1 } },
      { text: '아이들을 가르쳐온 사람. 사람을 키우는 쪽.', w: { LEARN: 3, CARE: 1 } }
    ]
  },
  {
    id: 'q3',
    scene: '어느 밤, 가족이 당신의 방문을 두드린다.',
    title: '“요즘 너는 왜 그러니.” 가장 가까운 사람이 걱정하는 당신의 모습은?',
    options: [
      { text: '위험한 일에 늘 앞장선다.', w: { OPS: 3, CARE: 1 } },
      { text: '남의 일에 돈을 다 써버린다.', w: { FUND: 3, CARE: 1 } },
      { text: '세상에 알리는 일만 한다.', w: { VOICE: 3, WORLD: 1 } },
      { text: '집에 있지 않고 남의 아이를 가르친다.', w: { LEARN: 3, CARE: 1 } }
    ]
  },
  {
    id: 'q4',
    scene: '1922년, 한 번뿐인 기회가 온다.',
    title: '당신이 걸 수 있는 것은 단 하나. 무엇에 걸겠는가?',
    options: [
      { text: '요인 한 사람을 끊어낸다.', w: { OPS: 3, VOICE: 1 } },
      { text: '조직의 살림과 자금 줄을 맡는다.', w: { FUND: 3, CARE: 1 } },
      { text: '신문 한 장을 만든다.', w: { VOICE: 3, LEARN: 1 } },
      { text: '학교 하나를 세운다.', w: { LEARN: 3, FUND: 1 } }
    ]
  },
  {
    id: 'q5',
    scene: '긴 겨울을 지나는 중이다.',
    title: '당신이 가장 견디기 힘든 것은?',
    options: [
      { text: '아무것도 하지 못하는 무력함.', w: { OPS: 3, FUND: 1 } },
      { text: '옆에서 누군가 굶고 병들어 가는 것.', w: { CARE: 3, FUND: 1 } },
      { text: '거짓이 기록으로 남는 것.', w: { VOICE: 3, LEARN: 1 } },
      { text: '우리의 말과 이름이 사라지는 것.', w: { LEARN: 3, VOICE: 1 } }
    ]
  },
  {
    id: 'q6',
    scene: '낯선 항구에 막 닿았다.',
    title: '이름도 말도 통하지 않는 땅. 당신이 가장 먼저 하는 일은?',
    options: [
      { text: '같은 뜻의 사람을 찾아 흔적을 따라간다.', w: { WORLD: 3, FUND: 1 } },
      { text: '일자리를 구해 돈을 모은다.', w: { FUND: 3, CARE: 1 } },
      { text: '동포 아이들의 학교를 먼저 연다.', w: { LEARN: 3, WORLD: 1 } },
      { text: '훈련소를 찾아가 총을 배운다.', w: { OPS: 3, WORLD: 1 } }
    ]
  },
  {
    id: 'q7',
    scene: '재판정, 판사의 마지막 질문.',
    title: '“할 말이 있으면 하라.” 당신이 남기는 한 문장에 가장 가까운 것은?',
    options: [
      { text: '“내가 한 일은 조국을 위한 것이다.”', w: { OPS: 3, VOICE: 1 } },
      { text: '“동지들은 끝까지 해낼 것이다.”', w: { FUND: 3, OPS: 1 } },
      { text: '“역사가 이 재판을 다시 심판할 것이다.”', w: { VOICE: 3, LEARN: 1 } },
      { text: '“이 아이들이 자라면 조선은 다시 선다.”', w: { LEARN: 3, CARE: 1 } }
    ]
  },
  {
    id: 'q8',
    scene: '훗날, 누군가 당신을 떠올렸다.',
    title: '그 기억이 무엇이면 좋겠는가?',
    options: [
      { text: '거리에서 총을 들고 섰던 사람.', w: { OPS: 3, VOICE: 1 } },
      { text: '굶는 사람에게 밥을 건넨 손.', w: { CARE: 3, FUND: 1 } },
      { text: '지하로 이어진 편지 한 장.', w: { FUND: 3, VOICE: 1 } },
      { text: '칠판 앞에 서 있던 뒷모습.', w: { LEARN: 3, CARE: 1 } }
    ]
  },
  {
    id: 'q9',
    scene: '오늘, 할 수 있는 일이 하나 남았다.',
    title: '남은 힘을 어디에 쓰겠는가?',
    options: [
      { text: '위험을 무릅쓰고 판을 뒤집는다.', w: { OPS: 3, WORLD: 1 } },
      { text: '뒤에서 사람과 자금을 잇는다.', w: { FUND: 3, VOICE: 1 } },
      { text: '지금 일어난 일을 기록으로 남긴다.', w: { VOICE: 3, LEARN: 1 } },
      { text: '다음 세대를 가르친다.', w: { LEARN: 3, CARE: 1 } }
    ]
  },
  {
    id: 'q10',
    scene: '국경을 넘어야 할 때가 왔다.',
    title: '조국을 떠나 할 수 있는 일은 무엇이라고 생각하는가?',
    options: [
      { text: '국경을 넘어 직접 총을 든다.', w: { OPS: 2, WORLD: 2 } },
      { text: '외국 인사에게 조선을 설명하는 글을 쓴다.', w: { WORLD: 2, LEARN: 2, VOICE: 1 } },
      { text: '만주 벌판에서 부대를 만든다.', w: { OPS: 3, WORLD: 1, FUND: 1 } },
      { text: '동포 아이들에게 우리 말과 글을 가르친다.', w: { LEARN: 3, WORLD: 1 } }
    ]
  }
];

const AXES = ['OPS', 'FUND', 'VOICE', 'LEARN', 'WORLD', 'CARE'];

function emptyVector() {
  const v = {};
  AXES.forEach((a) => { v[a] = 0; });
  return v;
}

function addWeights(vec, w, mult) {
  const k = mult === undefined ? 1 : mult;
  Object.keys(w).forEach((axis) => { vec[axis] = (vec[axis] || 0) + w[axis] * k; });
  return vec;
}

/* 코사인 유사도: 응답 벡터와 인물 프로필 벡터의 방향 비교 */
function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  AXES.forEach((k) => {
    const x = a[k] || 0, y = b[k] || 0;
    dot += x * y; na += x * x; nb += y * y;
  });
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

/* 동점 방지를 위한 보조 점수: 축별 절대점수 차이를 약하게 반영 */
function ranking(vec, figures, profiles, biasTable) {
  const bias = biasTable || {};
  return figures
    .map((f) => {
      const p = profiles[f.id];
      const cos = cosine(vec, p);
      return { id: f.id, score: cos + (bias[f.id] || 0), cos };
    })
    .sort((x, y) => y.score - x.score);
}

function pickFigure(vec, figures, profiles, biasTable) {
  const r = ranking(vec, figures, profiles, biasTable);
  return r[0].id;
}

if (typeof module !== 'undefined') {
  module.exports = { QUESTIONS, AXES, emptyVector, addWeights, cosine, ranking, pickFigure };
}
