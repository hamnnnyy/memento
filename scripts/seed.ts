import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore';

const app = initializeApp({
  apiKey: 'AIzaSyCC5wgKSbN34BdqW1QdvpvcD_jNMmKYh0o',
  authDomain: 'memento-5f838.firebaseapp.com',
  projectId: 'memento-5f838',
  storageBucket: 'memento-5f838.firebasestorage.app',
  messagingSenderId: '176832968914',
  appId: '1:176832968914:web:ae5bffc7c17d280d36950b',
});

const db = getFirestore(app);

const SEED_UID = 'seed-user-001';

const mementos = [
  // 부산 해운대
  {
    lat: 35.1587, lng: 129.1604,
    authorNickname: '파도소리',
    content: '파도 소리가 너무 좋아서 한참을 앉아 있었다. 혼자였지만 외롭지 않았다.',
  },
  {
    lat: 35.1592, lng: 129.1611,
    authorNickname: '여름여행자',
    content: '해운대 처음 왔는데 생각보다 훨씬 넓다. 모래가 정말 고와.',
  },
  // 부산 광안리
  {
    lat: 35.1530, lng: 129.1183,
    authorNickname: '광안대교',
    content: '야경이 진짜다. 사진으로는 절대 못 담는 느낌. 꼭 밤에 와야 해.',
  },
  {
    lat: 35.1523, lng: 129.1175,
    authorNickname: '새벽산책',
    content: '새벽 5시 광안리. 아무도 없는 해변. 이 고요함을 누군가도 느껴봤으면.',
  },
  // 부산역
  {
    lat: 35.1153, lng: 129.0418,
    authorNickname: '귀향길',
    content: 'KTX 타고 서울 올라가는 길. 부산이 그리울 것 같다는 걸 이미 여기서 느낀다.',
  },
  // 서면
  {
    lat: 35.1578, lng: 129.0593,
    authorNickname: '서면사람',
    content: '서면 지하상가 미로 같은데 묘하게 익숙해. 3년째 다니는 곳.',
  },
  // 남포동
  {
    lat: 35.0979, lng: 129.0298,
    authorNickname: '씨앗호떡',
    content: '줄 30분 서서 먹는 호떡이 이렇게 맛있을 일이냐. 다음에 또 올게.',
  },
  // 부산대학교 앞
  {
    lat: 35.2330, lng: 129.0843,
    authorNickname: '대학원생',
    content: '논문 쓰다 지쳐서 나왔다. 이 골목 카페들 덕분에 살고 있음.',
  },
  // 감천문화마을
  {
    lat: 35.0967, lng: 129.0104,
    authorNickname: '색깔여행',
    content: '계단 올라가다 숨이 찼는데 위에서 본 뷰에 바로 회복됐다. 진짜 예쁘다.',
  },
  {
    lat: 35.0972, lng: 129.0110,
    authorNickname: '길냥이친구',
    content: '고양이가 먼저 말 걸어줬다. 오늘 첫 대화 상대가 고양이였던 하루.',
  },
  // 서울 홍대
  {
    lat: 37.5563, lng: 126.9235,
    authorNickname: '홍대밴드',
    content: '길거리 버스킹 보다가 한 시간이 지났다. 노래 한 곡이 이렇게 길게 느껴진 건 처음.',
  },
  // 서울 경복궁
  {
    lat: 37.5796, lng: 126.9770,
    authorNickname: '한복여행자',
    content: '한복 입고 경복궁 왔는데 외국인이 사진 찍어달라고 했다. 내가 관광지가 됐다.',
  },
  // 제주 성산일출봉
  {
    lat: 33.4586, lng: 126.9424,
    authorNickname: '제주살이',
    content: '일출봉 정상에서 해 뜨는 거 봤다. 새벽 4시에 일어나길 잘했다.',
  },
  // 서울 성수동
  {
    lat: 37.5448, lng: 127.0557,
    authorNickname: '성수커피',
    content: '카페가 이렇게 많은 곳도 처음이다. 그런데 다 각자의 분위기가 달라서 신기해.',
  },
  // 부산 강서구 (BSSM 근처)
  {
    lat: 35.1900, lng: 128.9050,
    authorNickname: '낙동강뷰',
    content: '낙동강 옆에서 자전거 탔다. 강바람이 이렇게 시원할 줄이야.',
  },
  {
    lat: 35.1830, lng: 128.9120,
    authorNickname: '강서구민',
    content: '여기 사람이 많이 없어서 오히려 좋다. 조용하고 공기도 좋고.',
  },
  {
    lat: 35.1950, lng: 128.9000,
    authorNickname: '석양감상',
    content: '해질 때 여기서 보는 하늘이 진짜 예쁘다. 매일 와도 질리지 않을 것 같아.',
  },
  {
    lat: 35.1870, lng: 128.8980,
    authorNickname: '혼자걷기',
    content: '걷다가 길 잃었는데 괜히 기분이 좋았다. 낯선 골목이 주는 설렘.',
  },
];

async function seed() {
  console.log(`Seeding ${mementos.length} mementos...`);
  const col = collection(db, 'mementos');

  for (const m of mementos) {
    const { lat, lng, authorNickname, content } = m;
    await addDoc(col, {
      authorId: SEED_UID,
      authorNickname,
      content,
      photoUri: null,
      lat,
      lng,
      radiusMeters: 100,
      createdAt: Timestamp.now(),
      reactionCount: 0,
      discoveredCount: 0,
      replyCount: 0,
    });
    console.log(`  ✓ ${authorNickname}: ${content.slice(0, 30)}...`);
  }

  console.log('\nDone! Firestore에 더미 데이터가 추가됐습니다.');
  process.exit(0);
}

seed().catch((e) => {
  console.error('Seed failed:', e);
  process.exit(1);
});
