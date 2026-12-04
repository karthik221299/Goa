import { FriendCharacter, MoodOption } from '../types';

export const FRIENDS: FriendCharacter[] = [
  {
    id: 'karthik',
    name: 'Karthik',
    nickname: 'Trip Driver',
    vibe: 'Holds the car keys, the route, and everyone’s sunglasses.',
    secretNote: 'Already mentally mapped every palm-lined bend in South Goa.',
    avatarUrl: '/src/assets/images/avatar_karthik_cartoon_1796356868056.jpg',
    accentColor: '#C46B4D',
    seatLabel: 'Driver Seat',
  },
  {
    id: 'madhu',
    name: 'Madhu',
    nickname: 'Sunset Seeker',
    vibe: 'Spots golden hour three kilometres before anyone looks up.',
    secretNote: 'Packed three separate folders of coastal linen outfits.',
    avatarUrl: '/src/assets/images/avatar_madhu_cartoon_1796356870232.jpg',
    accentColor: '#5E8C9A',
    seatLabel: 'Front Window',
  },
  {
    id: 'bijesh',
    name: 'Bijesh',
    nickname: 'Snack Inspector',
    vibe: 'Naps through curves, wakes immediately for garlic prawns & chai.',
    secretNote: 'Believes no road trip counts without roadside bun maska.',
    avatarUrl: '/src/assets/images/avatar_bijesh_cartoon_1796356868868.jpg',
    accentColor: '#D4A857',
    seatLabel: 'Window Seat',
  },
  {
    id: 'purvika',
    name: 'Purvika',
    nickname: 'Candid Camera',
    vibe: 'Catches every unguarded laugh before anyone strikes a pose.',
    secretNote: 'Yells "don’t move!" right when someone bites into toast.',
    avatarUrl: '/src/assets/images/avatar_purvika_cartoon_1796356867441.jpg',
    accentColor: '#7A8E78',
    seatLabel: 'Middle Lookout',
  },
  {
    id: 'chikki',
    name: 'Chikki',
    nickname: 'Late & Proud',
    vibe: 'Turns every palm-lined bend into an instant soundtrack moment.',
    secretNote: 'Saying "five minutes" since 2024; still brings the best energy.',
    avatarUrl: '/src/assets/images/avatar_chikki_cartoon_1796356868099.jpg',
    accentColor: '#C46B4D',
    seatLabel: 'Playlist Lead',
  },
  {
    id: 'anush',
    name: 'Anush',
    nickname: 'Party Captain',
    vibe: 'Saves his sharpest philosophies for low tide & late nights.',
    secretNote: 'Swears the Arabian Sea breeze hits different after 11 PM.',
    avatarUrl: '/src/assets/images/avatar_anush_cartoon_1796356865236.jpg',
    accentColor: '#5E8C9A',
    seatLabel: 'Backseat Sage',
  },
];

export const MOOD_OPTIONS: {
  id: MoodOption;
  caption: string;
  accent: string;
}[] = [
  { id: 'Beach hopping', caption: 'Barefoot morning coves & calm waves', accent: '#5E8C9A' },
  { id: 'Cafe hopping', caption: 'Iced coffees under bougainvillea shade', accent: '#C46B4D' },
  { id: 'Coastal drives', caption: 'Windows down along palm-lined roads', accent: '#7A8E78' },
  { id: 'Sunset spots', caption: 'Apricot skies & cliffside horizons', accent: '#D4A857' },
  { id: 'Party and nightlife', caption: 'Fairy lights, beach shacks & late nights', accent: '#C46B4D' },
  { id: 'Relaxing', caption: 'Slow mornings, naps & unhurried days', accent: '#5E8C9A' },
  { id: 'Trying local food', caption: 'Warm poi, garlic prawns & Goan curries', accent: '#7A8E78' },
];

export const STORY_SCENES = [
  { id: 'scene-1', label: 'Invitation', short: 'Cover' },
  { id: 'scene-2', label: 'Jan 7 · The Train', short: 'Train' },
  { id: 'scene-3', label: 'Jan 7 · Dabolim', short: 'Dabolim' },
  { id: 'scene-4', label: 'Jan 8 · South Goa', short: 'South Goa' },
  { id: 'scene-5', label: 'Jan 9 · North Goa', short: 'North Goa' },
  { id: 'scene-6', label: 'Jan 10 · Homeward', short: 'Return' },
  { id: 'moodboard', label: 'The Goa Moodboard', short: 'Moodboard' },
  { id: 'mood-poll', label: 'What Are We In The Mood For?', short: 'Mood Poll' },
  { id: 'memories', label: 'Our Little Memories', short: 'Memories' },
];
