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
