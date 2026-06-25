const ADJECTIVES = ['파란', '초록', '붉은', '하얀', '고요한', '떠도는', '새벽', '오래된', '잠든', '빈'];
const NOUNS = ['우산', '지붕', '달팽이', '구름', '별', '의자', '등대', '서점', '창문', '파도'];

export function generateNickname(): string {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  return `${adj} ${noun}`;
}
