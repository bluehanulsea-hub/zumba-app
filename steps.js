// 리듬·스텝 데이터. 여기에 추가하면 화면 코드를 고치지 않아도 목록에 나옵니다.
//
// 발 위치: x는 가운데에서 좌(-)·우(+), y는 앞(-)·뒤(+). 그림 범위는 대략 -70~70.
// weight: 체중이 실린 발 'L' | 'R' | 'both'
// move: 이 박자에 디디는 발 'L' | 'R' | null(움직임 없음)
// arms: 손 위치 1 = 앞, -1 = 뒤
// at: 묶음 안에서의 박자 위치(0부터). 반 박자는 0.5처럼 씁니다.
// check: '확정' | '확인 필요'

var RHYTHMS = [
  { id: 'merengue', name: '메렝게', bpm: { slow: 80, normal: 110, fast: 140 } }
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
  }
];
