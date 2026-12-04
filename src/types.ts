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

export interface RoadStop {
  id: string;
  timeWindow: string;
  name: string;
  note: string;
  kind: 'beach' | 'cafe' | 'food' | 'photo' | 'sunset';
}

export type GoaRegion = 'South Goa' | 'North Goa';

export type GoaPlaceCategory =
  | 'Cafe'
  | 'Restaurant'
  | 'Beach'
  | 'Bar'
  | 'Sunset Spot'
  | 'Activity';

export interface GoaPlace {
  id: string;
  region: GoaRegion;
  name: string;
  category: GoaPlaceCategory;
  photoUrl?: string;
  mapsUrl: string;
  budget: string;
  suggestedBy: FriendId;
  notes: string;
  votes: number;
  votedByMe?: boolean;
  isFavorite: boolean;
  isVisited: boolean;
  createdAt: string;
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

export type ExpenseCategory =
  | 'Accommodation'
  | 'Travel'
  | 'Fuel'
  | 'Food'
  | 'Cafes'
  | 'Beach Activities'
  | 'Shopping'
  | 'Miscellaneous';

export type SplitMode = 'equal' | 'custom';

export interface Expense {
  id: string;
  title: string;
  amount: number;
  paidBy: FriendId;
  category: ExpenseCategory;
  splitMode: SplitMode;
  participants: FriendId[];
  customSplits: Partial<Record<FriendId, number>>;
  dateLabel: string;
  createdAt: string;
}

export interface SettlementTransfer {
  from: FriendId;
  to: FriendId;
  amount: number;
}
