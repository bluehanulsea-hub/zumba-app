// 리듬·스텝 데이터. 여기에 추가하면 화면 코드를 고치지 않아도 목록에 나옵니다.
//
// startWeight: 시작 전 체중 (없으면 양발)
// tap: 체중 없이 찍는 발, rest: 발을 멈추는 박자
// stomp: 찍는 발을 진하게 채우고 '쿵'으로 표시
// heelUp: 뒤꿈치를 들고 앞꿈치로 딛는 발, note: 화면에 보이는 자세 설명
//
// 발 위치: x는 가운데에서 좌(-)·우(+), y는 앞(-)·뒤(+). 그림 영역은 스텝의 이동 범위에 맞춰 정해집니다.
// weight: 체중이 실린 발 'L' | 'R' | 'both'
// move: 이 박자에 디디는 발 'L' | 'R' | null(움직임 없음)
// arms: 손 위치 1 = 앞, -1 = 뒤
// at: 묶음 안에서의 박자 위치(0부터). 반 박자는 0.5처럼 씁니다.
// check: '확정' | '확인 필요'

var RHYTHMS = [
  { id: 'merengue', name: '메렝게', bpm: { slow: 80, normal: 110, fast: 140 } },
  { id: 'salsa', name: '살사', bpm: { slow: 80, normal: 110, fast: 140 } },
  { id: 'chacha', name: '차차차', bpm: { slow: 80, normal: 110, fast: 140 } },
  { id: 'cumbia', name: '쿰비아', bpm: { slow: 80, normal: 110, fast: 140 } },
  { id: 'reggaeton', name: '레게톤', bpm: { slow: 80, normal: 110, fast: 140 } }
];

var STEPS = [
  {
    id: 'merengue-march',
    rhythm: 'merengue',
    name: '행진',
    beats: 4,
    check: { feet: '확정', arms: '확인 필요' },
    armNote: '팔꿈치를 굽히고 걷듯이 번갈아 흔들기 (왼발일 때 오른팔이 앞)',
    frames: [
      { at: 0, label: '1', move: 'L', weight: 'L', L: { x: -35, y: 0 }, R: { x: 35, y: 0 }, arms: { L: -1, R: 1 } },
      { at: 1, label: '2', move: 'R', weight: 'R', L: { x: -35, y: 0 }, R: { x: 35, y: 0 }, arms: { L: 1, R: -1 } },
      { at: 2, label: '3', move: 'L', weight: 'L', L: { x: -35, y: 0 }, R: { x: 35, y: 0 }, arms: { L: -1, R: 1 } },
      { at: 3, label: '4', move: 'R', weight: 'R', L: { x: -35, y: 0 }, R: { x: 35, y: 0 }, arms: { L: 1, R: -1 } }
    ]
  },
  {
    id: 'merengue-side',
    rhythm: 'merengue',
    name: '옆 이동',
    beats: 8,
    check: { feet: '확인 필요', arms: '확인 필요' },
    armNote: '팔꿈치를 굽히고 박자마다 번갈아 흔들기 (1박에 오른팔이 앞)',
    frames: [
      { at: 0, label: '1', move: 'L', weight: 'L', L: { x: -24, y: 0 }, R: { x: 54, y: 0 }, arms: { L: -1, R: 1 } },
      { at: 1, label: '2', move: 'R', weight: 'R', L: { x: -24, y: 0 }, R: { x: 24, y: 0 }, arms: { L: 1, R: -1 } },
      { at: 2, label: '3', move: 'L', weight: 'L', L: { x: -54, y: 0 }, R: { x: 24, y: 0 }, arms: { L: -1, R: 1 } },
      { at: 3, label: '4', move: 'R', weight: 'L', L: { x: -54, y: 0 }, R: { x: -6, y: 0 }, arms: { L: 1, R: -1 }, tap: 'R' },
      { at: 4, label: '5', move: 'R', weight: 'R', L: { x: -54, y: 0 }, R: { x: 24, y: 0 }, arms: { L: -1, R: 1 } },
      { at: 5, label: '6', move: 'L', weight: 'L', L: { x: -24, y: 0 }, R: { x: 24, y: 0 }, arms: { L: 1, R: -1 } },
      { at: 6, label: '7', move: 'R', weight: 'R', L: { x: -24, y: 0 }, R: { x: 54, y: 0 }, arms: { L: -1, R: 1 } },
      { at: 7, label: '8', move: 'L', weight: 'R', L: { x: 6, y: 0 }, R: { x: 54, y: 0 }, arms: { L: 1, R: -1 }, tap: 'L' }
    ]
  },
  {
    id: 'salsa-basic',
    rhythm: 'salsa',
    name: '앞뒤 베이직',
    beats: 8,
    check: { feet: '확정', arms: '확인 필요' },
    armNote: '팔꿈치를 굽히고 번갈아 흔들기 (왼발을 디딜 때 오른팔이 앞), 4·8박은 쉼',
    frames: [
      { at: 0, label: '1', move: 'L', weight: 'L', L: { x: -24, y: -40 }, R: { x: 24, y: 0 }, arms: { L: -1, R: 1 } },
      { at: 1, label: '2', move: 'R', weight: 'R', L: { x: -24, y: -40 }, R: { x: 24, y: 0 }, arms: { L: 1, R: -1 } },
      { at: 2, label: '3', move: 'L', weight: 'L', L: { x: -24, y: 0 }, R: { x: 24, y: 0 }, arms: { L: -1, R: 1 } },
      { at: 3, label: '쉼', move: null, weight: 'L', L: { x: -24, y: 0 }, R: { x: 24, y: 0 }, arms: { L: -1, R: 1 }, rest: true },
      { at: 4, label: '5', move: 'R', weight: 'R', L: { x: -24, y: 0 }, R: { x: 24, y: 40 }, arms: { L: 1, R: -1 } },
      { at: 5, label: '6', move: 'L', weight: 'L', L: { x: -24, y: 0 }, R: { x: 24, y: 40 }, arms: { L: -1, R: 1 } },
      { at: 6, label: '7', move: 'R', weight: 'R', L: { x: -24, y: 0 }, R: { x: 24, y: 0 }, arms: { L: 1, R: -1 } },
      { at: 7, label: '쉼', move: null, weight: 'R', L: { x: -24, y: 0 }, R: { x: 24, y: 0 }, arms: { L: 1, R: -1 }, rest: true }
    ]
  },
  {
    id: 'salsa-side',
    rhythm: 'salsa',
    name: '옆 베이직',
    beats: 8,
    check: { feet: '확인 필요', arms: '확인 필요' },
    armNote: '팔꿈치를 굽히고 번갈아 흔들기 (왼발을 디딜 때 오른팔이 앞), 4·8박은 쉼',
    frames: [
      { at: 0, label: '1', move: 'L', weight: 'L', L: { x: -55, y: 0 }, R: { x: 24, y: 0 }, arms: { L: -1, R: 1 } },
      { at: 1, label: '2', move: 'R', weight: 'R', L: { x: -55, y: 0 }, R: { x: 24, y: 0 }, arms: { L: 1, R: -1 } },
      { at: 2, label: '3', move: 'L', weight: 'L', L: { x: -24, y: 0 }, R: { x: 24, y: 0 }, arms: { L: -1, R: 1 } },
      { at: 3, label: '쉼', move: null, weight: 'L', L: { x: -24, y: 0 }, R: { x: 24, y: 0 }, arms: { L: -1, R: 1 }, rest: true },
      { at: 4, label: '5', move: 'R', weight: 'R', L: { x: -24, y: 0 }, R: { x: 55, y: 0 }, arms: { L: 1, R: -1 } },
      { at: 5, label: '6', move: 'L', weight: 'L', L: { x: -24, y: 0 }, R: { x: 55, y: 0 }, arms: { L: -1, R: 1 } },
      { at: 6, label: '7', move: 'R', weight: 'R', L: { x: -24, y: 0 }, R: { x: 24, y: 0 }, arms: { L: 1, R: -1 } },
      { at: 7, label: '쉼', move: null, weight: 'R', L: { x: -24, y: 0 }, R: { x: 24, y: 0 }, arms: { L: 1, R: -1 }, rest: true }
    ]
  },
  {
    id: 'chacha-basic',
    rhythm: 'chacha',
    name: '앞뒤 베이직',
    beats: 8,
    startWeight: 'R',
    check: { feet: '확정', arms: '확인 필요' },
    armNote: '팔꿈치를 굽히고 번갈아 흔들기 (왼발을 디딜 때 오른팔이 앞)',
    frames: [
      { at: 0, label: '2', move: 'L', weight: 'L', L: { x: -9, y: -40 }, R: { x: 69, y: 0 }, arms: { L: -1, R: 1 } },
      { at: 1, label: '3', move: 'R', weight: 'R', L: { x: -9, y: -40 }, R: { x: 69, y: 0 }, arms: { L: 1, R: -1 } },
      { at: 2, label: '4', move: 'L', weight: 'L', L: { x: -39, y: 0 }, R: { x: 69, y: 0 }, arms: { L: -1, R: 1 } },
      { at: 2.5, label: '&', move: 'R', weight: 'R', L: { x: -39, y: 0 }, R: { x: 9, y: 0 }, arms: { L: 1, R: -1 } },
      { at: 3, label: '1', move: 'L', weight: 'L', L: { x: -69, y: 0 }, R: { x: 9, y: 0 }, arms: { L: -1, R: 1 } },
      { at: 4, label: '2', move: 'R', weight: 'R', L: { x: -69, y: 0 }, R: { x: 9, y: 40 }, arms: { L: 1, R: -1 } },
      { at: 5, label: '3', move: 'L', weight: 'L', L: { x: -69, y: 0 }, R: { x: 9, y: 40 }, arms: { L: -1, R: 1 } },
      { at: 6, label: '4', move: 'R', weight: 'R', L: { x: -69, y: 0 }, R: { x: 39, y: 0 }, arms: { L: 1, R: -1 } },
      { at: 6.5, label: '&', move: 'L', weight: 'L', L: { x: -9, y: 0 }, R: { x: 39, y: 0 }, arms: { L: -1, R: 1 } },
      { at: 7, label: '1', move: 'R', weight: 'R', L: { x: -9, y: 0 }, R: { x: 69, y: 0 }, arms: { L: 1, R: -1 } }
    ]
  },
  {
    id: 'cumbia-two-step',
    rhythm: 'cumbia',
    name: '투 스텝',
    beats: 8,
    check: { feet: '확인 필요', arms: '확인 필요' },
    armNote: '팔 동작은 아직 정하지 않음 (확인 필요)',
    note: '숫자에 R 앞꿈치로 쿵 (뒤꿈치 들기), &에 뒤의 L로 짝',
    frames: [
      { at: 0, label: '1', move: 'R', weight: 'R', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 }, heelUp: 'R' },
      { at: 0.5, label: '&', move: 'L', weight: 'L', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 } },
      { at: 1, label: '2', move: 'R', weight: 'R', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 }, heelUp: 'R' },
      { at: 1.5, label: '&', move: 'L', weight: 'L', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 } },
      { at: 2, label: '3', move: 'R', weight: 'R', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 }, heelUp: 'R' },
      { at: 2.5, label: '&', move: 'L', weight: 'L', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 } },
      { at: 3, label: '4', move: 'R', weight: 'R', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 }, heelUp: 'R' },
      { at: 3.5, label: '&', move: 'L', weight: 'L', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 } },
      { at: 4, label: '5', move: 'R', weight: 'R', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 }, heelUp: 'R' },
      { at: 4.5, label: '&', move: 'L', weight: 'L', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 } },
      { at: 5, label: '6', move: 'R', weight: 'R', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 }, heelUp: 'R' },
      { at: 5.5, label: '&', move: 'L', weight: 'L', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 } },
      { at: 6, label: '7', move: 'R', weight: 'R', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 }, heelUp: 'R' },
      { at: 6.5, label: '&', move: 'L', weight: 'L', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 } },
      { at: 7, label: '8', move: 'R', weight: 'R', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 }, heelUp: 'R' },
      { at: 7.5, label: '&', move: 'L', weight: 'L', L: { x: -24, y: 28 }, R: { x: 24, y: -28 }, arms: { L: 0, R: 0 } }
    ]
  },
  {
    id: 'reggaeton-stomp',
    rhythm: 'reggaeton',
    name: '스톰프',
    beats: 8,
    check: { feet: '확인 필요', arms: '확인 필요' },
    armNote: '찍을 때 두 손을 몸 쪽으로 당기기',
    note: '무릎을 살짝 굽혀 자세를 낮추고 상체를 살짝 숙이기, 발바닥 전체로 부드럽게 딛기',
    frames: [
      { at: 0, label: '1', move: 'R', weight: 'L', L: { x: -22, y: 0 }, R: { x: 22, y: -40 }, arms: { L: -1, R: -1 }, tap: 'R', stomp: true },
      { at: 0.5, label: '&', move: 'R', weight: 'R', L: { x: -22, y: 0 }, R: { x: 22, y: 0 }, arms: { L: 1, R: 1 } },
      { at: 1, label: '2', move: 'L', weight: 'R', L: { x: -22, y: -40 }, R: { x: 22, y: 0 }, arms: { L: -1, R: -1 }, tap: 'L', stomp: true },
      { at: 1.5, label: '&', move: 'L', weight: 'L', L: { x: -22, y: 0 }, R: { x: 22, y: 0 }, arms: { L: 1, R: 1 } },
      { at: 2, label: '3', move: 'R', weight: 'L', L: { x: -22, y: 0 }, R: { x: 22, y: -40 }, arms: { L: -1, R: -1 }, tap: 'R', stomp: true },
      { at: 2.5, label: '&', move: 'R', weight: 'R', L: { x: -22, y: 0 }, R: { x: 22, y: 0 }, arms: { L: 1, R: 1 } },
      { at: 3, label: '4', move: 'L', weight: 'R', L: { x: -22, y: -40 }, R: { x: 22, y: 0 }, arms: { L: -1, R: -1 }, tap: 'L', stomp: true },
      { at: 3.5, label: '&', move: 'L', weight: 'L', L: { x: -22, y: 0 }, R: { x: 22, y: 0 }, arms: { L: 1, R: 1 } },
      { at: 4, label: '5', move: 'R', weight: 'L', L: { x: -22, y: 0 }, R: { x: 22, y: -40 }, arms: { L: -1, R: -1 }, tap: 'R', stomp: true },
      { at: 4.5, label: '&', move: 'R', weight: 'R', L: { x: -22, y: 0 }, R: { x: 22, y: 0 }, arms: { L: 1, R: 1 } },
      { at: 5, label: '6', move: 'L', weight: 'R', L: { x: -22, y: -40 }, R: { x: 22, y: 0 }, arms: { L: -1, R: -1 }, tap: 'L', stomp: true },
      { at: 5.5, label: '&', move: 'L', weight: 'L', L: { x: -22, y: 0 }, R: { x: 22, y: 0 }, arms: { L: 1, R: 1 } },
      { at: 6, label: '7', move: 'R', weight: 'L', L: { x: -22, y: 0 }, R: { x: 22, y: -40 }, arms: { L: -1, R: -1 }, tap: 'R', stomp: true },
      { at: 6.5, label: '&', move: 'R', weight: 'R', L: { x: -22, y: 0 }, R: { x: 22, y: 0 }, arms: { L: 1, R: 1 } },
      { at: 7, label: '8', move: 'L', weight: 'R', L: { x: -22, y: -40 }, R: { x: 22, y: 0 }, arms: { L: -1, R: -1 }, tap: 'L', stomp: true },
      { at: 7.5, label: '&', move: 'L', weight: 'L', L: { x: -22, y: 0 }, R: { x: 22, y: 0 }, arms: { L: 1, R: 1 } }
    ]
  }
];
