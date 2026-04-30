export type Lang = "ko" | "en";

export type Project = {
  id: string;
  slug: string;
  title: Record<Lang, string>;
  oneLiner: Record<Lang, string>;
  sketchPath: string;
  createdAt: string;
  completed?: boolean;
};

export const projects: Project[] = [
  {
    id: "01",
    slug: "signal-grid",
    title: { ko: "시그널 그리드", en: "signal grid" },
    oneLiner: {
      ko: "격자가 빛의 신호처럼 흐르는 첫 번째 실험",
      en: "a first study in grids that pulse like light signals"
    },
    sketchPath: "/sketches/01/index.html",
    createdAt: "2026-03",
    completed: true
  },
  {
    id: "02",
    slug: "orbit-study",
    title: { ko: "오비트 스터디", en: "orbit study" },
    oneLiner: {
      ko: "작은 입자들이 서로의 궤도를 암시한다",
      en: "small particles sketch the hint of shared orbits"
    },
    sketchPath: "/sketches/02/index.html",
    createdAt: "2026-03",
    completed: true
  },
  {
    id: "03",
    slug: "noise-field",
    title: { ko: "노이즈 필드", en: "noise field" },
    oneLiner: {
      ko: "펄린 노이즈 위를 천천히 떠도는 좌표들",
      en: "coordinates drifting through a perlin noise field"
    },
    sketchPath: "/sketches/03/index.html",
    createdAt: "2026-03",
    completed: true
  },
  {
    id: "04",
    slug: "ascii-rain",
    title: { ko: "아스키 레인", en: "ascii rain" },
    oneLiner: {
      ko: "문자와 중력이 만나는 작은 화면",
      en: "a small screen where type meets gravity"
    },
    sketchPath: "/sketches/04/index.html",
    createdAt: "2026-03",
    completed: true
  },
  {
    id: "05",
    slug: "moire-plate",
    title: { ko: "모아레 플레이트", en: "moire plate" },
    oneLiner: {
      ko: "겹친 선들이 만든 느린 착시",
      en: "a slow optical shimmer made from layered lines"
    },
    sketchPath: "/sketches/05/index.html",
    createdAt: "2026-04"
  },
  {
    id: "06",
    slug: "vector-bloom",
    title: { ko: "벡터 블룸", en: "vector bloom" },
    oneLiner: {
      ko: "방향 벡터가 꽃잎처럼 벌어지는 장면",
      en: "direction vectors unfolding like petals"
    },
    sketchPath: "/sketches/06/index.html",
    createdAt: "2026-04"
  },
  {
    id: "07",
    slug: "scanline-map",
    title: { ko: "스캔라인 맵", en: "scanline map" },
    oneLiner: {
      ko: "한 줄씩 읽히며 드러나는 지형",
      en: "terrain revealed one scanline at a time"
    },
    sketchPath: "/sketches/07/index.html",
    createdAt: "2026-04"
  },
  {
    id: "08",
    slug: "kinetic-type",
    title: { ko: "키네틱 타입", en: "kinetic type" },
    oneLiner: {
      ko: "글자가 좌표와 속도를 가진 물체가 된다",
      en: "letters become objects with position and velocity"
    },
    sketchPath: "/sketches/08/index.html",
    createdAt: "2026-04"
  },
  {
    id: "09",
    slug: "cellular-dusk",
    title: { ko: "셀룰러 더스크", en: "cellular dusk" },
    oneLiner: {
      ko: "셀룰러 오토마타의 어두운 가장자리",
      en: "the dark edge of a cellular automaton"
    },
    sketchPath: "/sketches/09/index.html",
    createdAt: "2026-04"
  },
  {
    id: "10",
    slug: "depth-buffer",
    title: { ko: "뎁스 버퍼", en: "depth buffer" },
    oneLiner: {
      ko: "깊이값이 화면의 리듬을 만든다",
      en: "depth values become the rhythm of the screen"
    },
    sketchPath: "/sketches/10/index.html",
    createdAt: "2026-04"
  },
  {
    id: "11",
    slug: "feedback-window",
    title: { ko: "피드백 윈도우", en: "feedback window" },
    oneLiner: {
      ko: "이전 프레임의 흔적이 다시 입력되는 창",
      en: "a window where the last frame becomes input again"
    },
    sketchPath: "/sketches/11/index.html",
    createdAt: "2026-04"
  }
];

export function getProject(id: string) {
  return projects.find((project) => project.id === id);
}
