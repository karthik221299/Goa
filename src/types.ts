export type FriendId = 'karthik' | 'madhu' | 'bijesh' | 'purvika' | 'chikki' | 'anush';

export interface FriendCharacter {
  id: FriendId;
  name: string;
  nickname: string;
  vibe: string;
  secretNote: string;
  avatarUrl: string;
  accentColor: string;
  seatLabel: string;
}

export type MoodOption =
  | 'Beach hopping'
  | 'Cafe hopping'
  | 'Coastal drives'
  | 'Sunset spots'
  | 'Party and nightlife'
  | 'Relaxing'
  | 'Trying local food';

export interface MoodVote {
  tripId: 'goa-2027';
  friendId: FriendId;
  friendName: string;
  moods: MoodOption[];
  updatedByUid: string;
  updatedAt?: unknown;
}

export interface GoaMemory {
  id: string;
  title: string;
  caption: string;
  author: string;
  mediaType: 'image' | 'video';
  dataUrl: string;
  createdAt: string;
  driveFileId?: string;
  driveWebViewLink?: string;
}
