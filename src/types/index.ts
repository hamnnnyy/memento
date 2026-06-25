export type LatLng = {
  latitude: number;
  longitude: number;
};

export type MementoStatus =
  | 'locked'     // 아직 내가 방문하지 않은 기억
  | 'discovered' // 내가 현장에서 발견한 기억
  | 'mine';      // 내가 현장에서 남긴 기억

export type Reply = {
  id: string;
  authorId: string;
  authorNickname: string;
  content: string;
  createdAt: number;
  location: LatLng;
};

export type Memento = {
  id: string;
  authorId: string;
  authorNickname: string;
  content: string;
  photoUri?: string;
  location: LatLng;
  radiusMeters: number;
  createdAt: number;
  unlocksAt?: number;
  status: MementoStatus;
  reactionCount: number;
  myReaction?: string;
  replyCount: number;
  replies?: Reply[];
  discoveredCount: number;
  firstDiscoveredAt?: number;
};

export type User = {
  id: string;
  nickname: string;
  isAnonymous: boolean;
  writtenCount: number;
  discoveredCount: number;
};

export type LocationState =
  | { status: 'idle' }
  | { status: 'requesting' }
  | { status: 'granted'; coords: LatLng }
  | { status: 'denied' };

export type DiscoveryNotification = {
  id: string;
  type: 'discovery';
  mementoId: string;
  mementoPreview: string;
  discovererNickname: string;
  daysAfterWrite: number;
  read: boolean;
  createdAt: number;
};
