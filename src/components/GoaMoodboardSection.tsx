import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  BeachShackBeerVignette,
  DiscoAndMusicDoodle,
} from './StorybookCharacters';
import { GoaPostageStamp } from './WatercolorArt';

interface MoodTile {
  id: string;
  title: string;
  tag: string;
  caption: string;
  imageSrc: string;
  tilt: string;
  bgFallback: string;
}

const MOODBOARD_TILES: MoodTile[] = [
  {
    id: 'beaches',
    title: 'Quiet Morning Coves',
    tag: 'Beaches',
    caption: 'Barefoot sand, warm Arabian Sea swells & tall casuarina shade.',
    imageSrc: '/src/assets/images/goa_mood_beach_1796407794968.jpg',
    tilt: '-1.2deg',
    bgFallback: '#DCE8EC',
  },
  {
    id: 'drives',
    title: 'Palm-Lined Coastal Drives',
    tag: 'Coastal Drives',
    caption: 'Windows rolled down past yellow Portuguese walls & bougainvillea.',
    imageSrc: '/src/assets/images/goa_mood_drive_1796407796459.jpg',
    tilt: '1deg',
    bgFallback: '#F4E5CE',
  },
  {
    id: 'cafes',
    title: 'Sun-Dappled Garden Cafes',
    tag: 'Cafes',
    caption: 'Slow iced coffees, flaky croissants & unhurried mornings.',
    imageSrc: '/src/assets/images/goa_mood_cafe_1796407795837.jpg',
    tilt: '-0.8deg',
    bgFallback: '#E6ECE2',
  },
  {
    id: 'food',
    title: 'Long Table Goan Feasts',
    tag: 'Goan Food',
    caption: 'Butter garlic prawns, tangy fish curry & warm basket of poi.',
    imageSrc: '/src/assets/images/goa_mood_food_1796407797561.jpg',
    tilt: '1.2deg',
    bgFallback: '#F6E2D5',
  },
  {
    id: 'sunset',
    title: 'Apricot Horizon Drinks',
    tag: 'Sunset Drinks',
    caption: 'Chilled glasses on the cliffside before the sky turns amber.',
    imageSrc: '/src/assets/images/goa_mood_sunset_1796407797561.jpg',
    tilt: '-1.1deg',
    bgFallback: '#F3D8BE',
  },
  {
    id: 'nightlife',
    title: 'Shacks, Fairy Lights & Music',
    tag: 'Shacks & Nightlife',
    caption: 'Warm string bulbs over wooden decks, guitar chords & barefoot laughs.',
    imageSrc: '/src/assets/images/goa_mood_nightlife_1796407798788.jpg',
    tilt: '0.9deg',
    bgFallback: '#2C364F',
  },
];

const MoodboardPhotoFrame: React.FC<{ tile: MoodTile }> = ({ tile }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.figure
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      whileHover={{ rotate: 0, y: -3 }}
      style={{ rotate: tile.tilt }}
      className="relative postcard-surface p-3 pb-4 flex flex-col justify-between"
    >
      <div
        aria-hidden="true"
        className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-3.5 washi-tape pointer-events-none"
      />

      <div
        className="overflow-hidden aspect-[4/3] mb-3 flex items-center justify-center"
        style={{ backgroundColor: tile.bgFallback }}
      >
        {!imgFailed ? (
          <img
            src={tile.imageSrc}
            alt={tile.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="p-4 text-center font-serif italic text-xs text-[#5C524B]">
            {tile.title}
          </div>
        )}
      </div>

      <figcaption className="space-y-1">
        <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-[#C46B4D] font-medium">
          {tile.tag}
        </p>
        <h3 className="font-display text-xl font-semibold text-[#2A2420] leading-snug">
          {tile.title}
        </h3>
        <p className="font-script text-lg text-[#5C524B] leading-snug">
          {tile.caption}
        </p>
      </figcaption>
    </motion.figure>
  );
};

export const GoaMoodboardSection: React.FC = () => {
  return (
    <section
      id="moodboard"
      className="py-16 sm:py-20 px-4 sm:px-8 border-t border-[#2A2420]/10 bg-[#FBF7F0] paper-grain"
    >
      <div className="max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-[#2A2420]/12">
          <div>
            <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#5E8C9A] font-medium">
              Holiday Scrapbook · Visual Inspiration
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#2A2420] leading-tight mt-1 tracking-tight">
              THE GOA <span className="italic font-normal text-[#C46B4D]">MOODBOARD</span>
            </h2>
            <p className="font-serif text-sm text-[#5C524B] mt-1.5 max-w-xl">
              Beaches · Coastal drives · Cafes · Goan food · Sunset drinks · Beach shacks · Music &amp; nightlife.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-end">
            <GoaPostageStamp label="SUMMER VIBE" sub="JAN 7–10" className="-rotate-2" />
          </div>
        </div>

        {/* Visual Editorial Scrapbook Collage */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {MOODBOARD_TILES.map((tile) => (
            <MoodboardPhotoFrame key={tile.id} tile={tile} />
          ))}
        </div>

        {/* Hand-Painted Scrapbook Vignette Strip */}
        <div className="mt-10 postcard-surface p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-5 bg-[#FFFDF8]/90">
          <div className="text-center sm:text-left max-w-lg">
            <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-[#7A8E78] font-medium">
              No Rigid Schedules
            </p>
            <p className="font-script text-2xl text-[#2A2420] mt-1 leading-snug">
              &ldquo;Just six friends, salty breeze, good playlists &amp; wherever the coastal road leads.&rdquo;
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <BeachShackBeerVignette className="w-20" />
            <div className="bg-[#232B3B] px-3.5 py-2 border border-[#F3DDA4]/40">
              <DiscoAndMusicDoodle />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
