import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MapPin,
  Heart,
  ThumbsUp,
  Check,
  Plus,
  Dices,
  Coffee,
  Umbrella,
  Trash2,
  Share2,
  Download,
  Upload,
  Camera,
  RefreshCw,
  Flame,
  X,
} from 'lucide-react';
import {
  FRIENDS,
  GOA_PLACE_CATEGORIES,
  INITIAL_GOA_PLACES,
} from '../data/tripData';
import {
  FriendId,
  GoaPlace,
  GoaPlaceCategory,
  GoaRegion,
} from '../types';
import { CharacterAvatar } from './CharacterAvatar';
import { GoaPostageStamp, PlaceCategoryWatercolor } from './WatercolorArt';

const STORAGE_KEY = 'goa_little_list_v1';
const VOTED_IDS_KEY = 'goa_voted_place_ids_v1';

const isSafeHttpUrl = (url: string): boolean => {
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const resizeImageFileToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image data.'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const maxSide = 760;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });

export const OurLittleGoaList: React.FC = () => {
  const [places, setPlaces] = useState<GoaPlace[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as GoaPlace[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fall back to initial Goa places
    }
    return INITIAL_GOA_PLACES;
  });

  const [votedIds, setVotedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(VOTED_IDS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return [];
  });

  const [syncState, setSyncState] = useState<'synced' | 'syncing' | 'offline'>('syncing');
  const [regionFilter, setRegionFilter] = useState<'All' | GoaRegion>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | GoaPlaceCategory>('All');
  const [quickFilter, setQuickFilter] = useState<'all' | 'favorites' | 'visited'>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'newest'>('popular');

  // Fun discovery roulette state
  const [discoveryPick, setDiscoveryPick] = useState<{
    mode: 'cafe' | 'beach';
    place: GoaPlace;
  } | null>(null);

  // Add-place form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [region, setRegion] = useState<GoaRegion>('South Goa');
  const [category, setCategory] = useState<GoaPlaceCategory>('Cafe');
  const [mapsUrl, setMapsUrl] = useState('');
  const [budget, setBudget] = useState('');
  const [suggestedBy, setSuggestedBy] = useState<FriendId>('karthik');
  const [notes, setNotes] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Share / import drawer state
  const [showShareDrawer, setShowShareDrawer] = useState(false);
  const [importText, setImportText] = useState('');
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const fetchSharedPlaces = useCallback(async (quiet = false) => {
    if (!quiet) setSyncState('syncing');
    try {
      const res = await fetch('/api/places');
      if (!res.ok) throw new Error('Server fetch failed');
      const data = (await res.json()) as { places?: GoaPlace[] };
      if (Array.isArray(data.places)) {
        setPlaces(data.places);
        setSyncState('synced');
      }
    } catch {
      setSyncState('offline');
    }
  }, []);

  useEffect(() => {
    void fetchSharedPlaces();
    const timer = window.setInterval(() => {
      void fetchSharedPlaces(true);
    }, 15000);
    return () => clearInterval(timer);
  }, [fetchSharedPlaces]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(places));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [places]);

  useEffect(() => {
    try {
      localStorage.setItem(VOTED_IDS_KEY, JSON.stringify(votedIds));
    } catch {
      // Ignore quota errors
    }
  }, [votedIds]);

  const friendById = useMemo(() => new Map(FRIENDS.map((f) => [f.id, f])), []);
  const votedSet = useMemo(() => new Set(votedIds), [votedIds]);

  const filteredAndSortedPlaces = useMemo(() => {
    const filtered = places.filter((p) => {
      if (regionFilter !== 'All' && p.region !== regionFilter) return false;
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (quickFilter === 'favorites' && !p.isFavorite) return false;
      if (quickFilter === 'visited' && !p.isVisited) return false;
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'popular') {
        if (b.votes !== a.votes) return b.votes - a.votes;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [places, regionFilter, categoryFilter, quickFilter, sortBy]);

  const southPlaces = useMemo(
    () => filteredAndSortedPlaces.filter((p) => p.region === 'South Goa'),
    [filteredAndSortedPlaces]
  );

  const northPlaces = useMemo(
    () => filteredAndSortedPlaces.filter((p) => p.region === 'North Goa'),
    [filteredAndSortedPlaces]
  );

  const topSouthId = useMemo(() => {
    const allSouth = places.filter((p) => p.region === 'South Goa');
    if (allSouth.length === 0) return null;
    return [...allSouth].sort((a, b) => b.votes - a.votes)[0].id;
  }, [places]);

  const topNorthId = useMemo(() => {
    const allNorth = places.filter((p) => p.region === 'North Goa');
    if (allNorth.length === 0) return null;
    return [...allNorth].sort((a, b) => b.votes - a.votes)[0].id;
  }, [places]);

  const toggleVote = async (id: string) => {
    const alreadyVoted = votedSet.has(id);
    const action = alreadyVoted ? 'unvote' : 'vote';

    setVotedIds((prev) =>
      alreadyVoted ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setPlaces((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, votes: Math.max(0, p.votes + (alreadyVoted ? -1 : 1)) }
          : p
      )
    );

    try {
      const res = await fetch(`/api/places/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        const data = (await res.json()) as { places?: GoaPlace[] };
        if (Array.isArray(data.places)) setPlaces(data.places);
        setSyncState('synced');
      }
    } catch {
      setSyncState('offline');
    }
  };

  const toggleFavorite = async (id: string) => {
    setPlaces((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isFavorite: !p.isFavorite } : p))
    );
    try {
      const res = await fetch(`/api/places/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'toggleFavorite' }),
      });
      if (res.ok) {
        const data = (await res.json()) as { places?: GoaPlace[] };
        if (Array.isArray(data.places)) setPlaces(data.places);
        setSyncState('synced');
      }
    } catch {
      setSyncState('offline');
    }
  };

  const toggleVisited = async (id: string) => {
    setPlaces((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isVisited: !p.isVisited } : p))
    );
    try {
      const res = await fetch(`/api/places/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'toggleVisited' }),
      });
      if (res.ok) {
        const data = (await res.json()) as { places?: GoaPlace[] };
        if (Array.isArray(data.places)) setPlaces(data.places);
        setSyncState('synced');
      }
    } catch {
      setSyncState('offline');
    }
  };

  const removePlace = async (id: string) => {
    setPlaces((prev) => prev.filter((p) => p.id !== id));
    if (discoveryPick?.place.id === id) {
      setDiscoveryPick(null);
    }
    try {
      const res = await fetch(`/api/places/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        const data = (await res.json()) as { places?: GoaPlace[] };
        if (Array.isArray(data.places)) setPlaces(data.places);
        setSyncState('synced');
      }
    } catch {
      setSyncState('offline');
    }
  };

  const pickRandomSpot = (mode: 'cafe' | 'beach') => {
    const pool =
      mode === 'cafe'
        ? places.filter((p) => p.category === 'Cafe' || p.category === 'Restaurant')
        : places.filter((p) => p.category === 'Beach' || p.category === 'Sunset Spot');

    const candidates = pool.length > 0 ? pool : places;
    if (candidates.length === 0) return;

    const currentId = discoveryPick?.place.id;
    const withoutCurrent =
      candidates.length > 1 && currentId
        ? candidates.filter((p) => p.id !== currentId)
        : candidates;
    const chosen = withoutCurrent[Math.floor(Math.random() * withoutCurrent.length)];
    setDiscoveryPick({ mode, place: chosen });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const resized = await resizeImageFileToDataUrl(file);
      setPhotoUrl(resized);
      setFormError(null);
    } catch {
      setFormError('Could not load that image file. Try a smaller JPG or PNG.');
    }
  };

  const handleAddPlace = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError('Give this place a name first.');
      return;
    }

    const fallbackMaps = `https://maps.google.com/?q=${encodeURIComponent(
      `${trimmedName} ${region} Goa`
    )}`;
    const cleanedMaps = mapsUrl.trim()
      ? isSafeHttpUrl(mapsUrl)
        ? mapsUrl.trim()
        : fallbackMaps
      : fallbackMaps;

    if (mapsUrl.trim() && !isSafeHttpUrl(mapsUrl)) {
      setFormError('Please enter a valid http:// or https:// Google Maps link.');
      return;
    }

    const cleanedPhoto = photoUrl.trim();
    if (
      cleanedPhoto &&
      !cleanedPhoto.startsWith('data:image/') &&
      !isSafeHttpUrl(cleanedPhoto)
    ) {
      setFormError('Photo URL must start with https:// or be uploaded from your device.');
      return;
    }

    setSubmitting(true);
    const payload = {
      region,
      name: trimmedName,
      category,
      photoUrl: cleanedPhoto || undefined,
      mapsUrl: cleanedMaps,
      budget: budget.trim() || 'Pay as we go',
      suggestedBy,
      notes: notes.trim() || 'Added to our Goa notebook.',
    };

    try {
      const res = await fetch('/api/places', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = (await res.json()) as { place?: GoaPlace; places?: GoaPlace[] };
        if (Array.isArray(data.places)) setPlaces(data.places);
        if (data.place?.id) setVotedIds((prev) => [...prev, data.place!.id]);
        setSyncState('synced');
      } else {
        throw new Error('Server save failed');
      }
    } catch {
      const localId = `place-${Date.now()}`;
      setPlaces((prev) => [
        {
          id: localId,
          ...payload,
          votes: 1,
          isFavorite: false,
          isVisited: false,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setVotedIds((prev) => [...prev, localId]);
      setSyncState('offline');
    } finally {
      setSubmitting(false);
      setName('');
      setMapsUrl('');
      setBudget('');
      setNotes('');
      setPhotoUrl('');
      setFormError(null);
      setShowAddForm(false);
    }
  };

  const handleCopyListJson = async () => {
    try {
      const payload = JSON.stringify(places, null, 2);
      await navigator.clipboard.writeText(payload);
      setShareMessage('Copied your Goa list snapshot to clipboard.');
    } catch {
      setShareMessage('Could not access clipboard — use Download JSON instead.');
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(places, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'our-little-goa-list.json';
    a.click();
    URL.revokeObjectURL(url);
    setShareMessage('Downloaded our-little-goa-list.json.');
  };

  const handleImportJson = async () => {
    try {
      const parsed = JSON.parse(importText) as GoaPlace[];
      if (!Array.isArray(parsed)) {
        setShareMessage('Please paste a valid Goa list JSON array.');
        return;
      }
      const existingKeys = new Set(
        places.map((p) => `${p.name.toLowerCase()}::${p.region}`)
      );
      const validAdditions = parsed.filter(
        (item) =>
          item &&
          typeof item.name === 'string' &&
          (item.region === 'South Goa' || item.region === 'North Goa') &&
          !existingKeys.has(`${item.name.toLowerCase()}::${item.region}`)
      );
      if (validAdditions.length === 0) {
        setShareMessage('No new places found to merge.');
        return;
      }
      for (const item of validAdditions) {
        await fetch('/api/places', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item),
        }).catch(() => null);
      }
      await fetchSharedPlaces(true);
      setImportText('');
      setShareMessage(`Merged ${validAdditions.length} new place(s) into the shared list.`);
    } catch {
      setShareMessage('Could not read that JSON — check the pasted text.');
    }
  };

  const renderPlaceCard = (place: GoaPlace, index: number, isMostPopular: boolean) => {
    const friend = friendById.get(place.suggestedBy) ?? FRIENDS[0];
    const votedByMe = votedSet.has(place.id);
    const hasCustomPhoto =
      Boolean(place.photoUrl) &&
      !brokenImages[place.id] &&
      (place.photoUrl!.startsWith('data:image/') || isSafeHttpUrl(place.photoUrl!));

    return (
      <motion.article
        key={place.id}
        layout
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.2) }}
        className="relative postcard-surface p-3.5 sm:p-4 flex flex-col justify-between group"
      >
        <div
          aria-hidden="true"
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-3.5 washi-tape pointer-events-none"
        />

        {isMostPopular && (
          <div className="absolute top-5 left-5 z-20 inline-flex items-center gap-1 px-2 py-0.5 bg-[#F3DDA4] border border-[#2A2420]/20 text-[#2A2420] font-sans text-[9px] font-semibold uppercase tracking-[0.14em] shadow-xs">
            <Flame className="w-3 h-3 text-[#C46B4D]" />
            <span>Most Popular</span>
          </div>
        )}

        {place.isVisited && (
          <div
            aria-label="Visited"
            className="absolute top-5 right-5 z-20 px-2.5 py-0.5 border-2 border-[#7A8E78] bg-[#FFFDF8]/90 text-[#7A8E78] font-sans text-[10px] font-semibold uppercase tracking-[0.2em] -rotate-6 pointer-events-none shadow-xs"
          >
            Visited
          </div>
        )}

        <div>
          <div className="relative aspect-[4/3] overflow-hidden bg-[#F5EFE4] border border-[#2A2420]/10 mb-3">
            {hasCustomPhoto ? (
              <img
                src={place.photoUrl}
                alt={place.name}
                referrerPolicy="no-referrer"
                onError={() =>
                  setBrokenImages((prev) => ({ ...prev, [place.id]: true }))
                }
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              <PlaceCategoryWatercolor category={place.category} />
            )}
          </div>

          <div className="flex items-center justify-between gap-2 text-[10px] font-sans uppercase tracking-[0.18em] text-[#5C524B]">
            <span className="text-[#C46B4D] font-medium">{place.category}</span>
            <span className="truncate">{place.budget}</span>
          </div>

          <h4 className="font-display text-2xl font-semibold text-[#2A2420] leading-tight mt-1">
            {place.name}
          </h4>

          <p className="font-script text-lg text-[#5C524B] leading-snug mt-1.5">
            &ldquo;{place.notes}&rdquo;
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#2A2420]/10 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <CharacterAvatar friend={friend} size="xs" ringColor="#FFFDF8" />
              <span className="font-serif italic text-xs text-[#5C524B] truncate">
                By {friend.name}
              </span>
            </div>

            {isSafeHttpUrl(place.mapsUrl) && (
              <a
                href={place.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-sans uppercase tracking-[0.14em] text-[#5E8C9A] hover:text-[#2A2420] underline underline-offset-4 shrink-0"
              >
                <MapPin className="w-3 h-3" />
                <span>Maps</span>
              </a>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 pt-1 text-xs font-sans">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => toggleVote(place.id)}
                className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  votedByMe
                    ? 'text-[#C46B4D] font-semibold'
                    : 'text-[#5C524B] hover:text-[#2A2420]'
                }`}
                aria-label={`Vote for ${place.name}`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span className="tabular-nums">{place.votes}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleFavorite(place.id)}
                className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                  place.isFavorite
                    ? 'text-[#C46B4D]'
                    : 'text-[#5C524B]/70 hover:text-[#C46B4D]'
                }`}
                aria-label={`Favourite ${place.name}`}
                title="Save as favourite"
              >
                <Heart
                  className={`w-3.5 h-3.5 ${place.isFavorite ? 'fill-[#C46B4D]' : ''}`}
                />
              </button>

              <button
                type="button"
                onClick={() => toggleVisited(place.id)}
                className={`inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                  place.isVisited
                    ? 'text-[#7A8E78] font-semibold'
                    : 'text-[#5C524B] hover:text-[#2A2420]'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>{place.isVisited ? 'Visited' : 'Mark Visited'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => removePlace(place.id)}
              className="text-[#5C524B]/50 hover:text-[#C46B4D] p-1 cursor-pointer"
              aria-label={`Remove ${place.name}`}
              title="Remove place"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </motion.article>
    );
  };

  return (
    <section
      id="goa-list"
      className="py-16 sm:py-20 px-4 sm:px-8 border-t border-[#2A2420]/10 bg-[#FBF7F0] paper-grain"
    >
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-7 border-b border-[#2A2420]/12">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#C46B4D] font-medium">
                Synced Across All Six Friends
              </p>
              <button
                type="button"
                onClick={() => fetchSharedPlaces()}
                className="inline-flex items-center gap-1 font-sans text-[10px] uppercase tracking-[0.14em] text-[#5E8C9A] hover:text-[#2A2420] cursor-pointer"
                title="Refresh shared wishlist"
              >
                <RefreshCw
                  className={`w-3 h-3 ${syncState === 'syncing' ? 'animate-spin' : ''}`}
                />
                <span>
                  {syncState === 'synced'
                    ? 'Live Synced'
                    : syncState === 'syncing'
                    ? 'Syncing...'
                    : 'Offline Cache'}
                </span>
              </button>
            </div>

            <h2 className="font-display text-4xl sm:text-5xl font-semibold text-[#2A2420] leading-[1.02] mt-1.5 tracking-tight">
              OUR LITTLE GOA <span className="italic font-normal text-[#5E8C9A]">LIST</span>
            </h2>
            <p className="font-script text-2xl text-[#5C524B] mt-1">
              Know a place? Add it. Want to go? Vote for it.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-end">
            <GoaPostageStamp label="SOUTH & NORTH" sub="SHARED LIST" className="-rotate-2 hidden sm:inline-flex" />

            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 bg-[#2A2420] hover:bg-[#3D342E] text-[#FBF7F0] font-sans text-xs uppercase tracking-[0.18em] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showAddForm ? 'Close Form' : 'Add a Place'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowShareDrawer((v) => !v)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-[#2A2420]/20 hover:border-[#2A2420] text-[#2A2420] font-sans text-xs uppercase tracking-[0.16em] transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Export / Merge</span>
            </button>
          </div>
        </div>

        {/* Fun Discovery Roulette */}
        <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-5 postcard-surface p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div>
              <p className="font-sans text-[10px] uppercase tracking-[0.22em] text-[#5E8C9A]">
                Indecisive Six?
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#2A2420] mt-0.5">
                Little Goa Roulette
              </h3>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => pickRandomSpot('cafe')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#F5EFE4] hover:bg-[#F3DDA4]/60 border border-[#2A2420]/20 text-[#2A2420] font-sans text-[11px] uppercase tracking-[0.16em] transition-colors cursor-pointer"
              >
                <Coffee className="w-3.5 h-3.5 text-[#C46B4D]" />
                <span>Random Cafe Picker</span>
              </button>

              <button
                type="button"
                onClick={() => pickRandomSpot('beach')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#E5EDF0] hover:bg-[#5E8C9A]/25 border border-[#2A2420]/20 text-[#2A2420] font-sans text-[11px] uppercase tracking-[0.16em] transition-colors cursor-pointer"
              >
                <Umbrella className="w-3.5 h-3.5 text-[#5E8C9A]" />
                <span>Beach Roulette</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 postcard-surface p-4 sm:p-5 flex items-center justify-between gap-4 bg-[#FFFDF8]">
            <AnimatePresence mode="wait">
              {discoveryPick ? (
                <motion.div
                  key={`${discoveryPick.mode}-${discoveryPick.place.id}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#C46B4D]">
                      {discoveryPick.mode === 'cafe' ? 'Drawn Cafe' : 'Drawn Beach'} ·{' '}
                      {discoveryPick.place.region}
                    </p>
                    <h4 className="font-display text-2xl sm:text-3xl font-semibold text-[#2A2420]">
                      {discoveryPick.place.name}
                    </h4>
                    <p className="font-script text-xl text-[#5C524B]">
                      &ldquo;{discoveryPick.place.notes}&rdquo;
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end gap-3 shrink-0">
                    {isSafeHttpUrl(discoveryPick.place.mapsUrl) && (
                      <a
                        href={discoveryPick.place.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#2A2420] text-[#FBF7F0] font-sans text-[11px] uppercase tracking-[0.16em]"
                      >
                        <MapPin className="w-3 h-3" />
                        <span>Open Map</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => pickRandomSpot(discoveryPick.mode)}
                      className="inline-flex items-center gap-1 text-[11px] font-sans uppercase tracking-[0.14em] text-[#5C524B] hover:text-[#2A2420] underline underline-offset-4 cursor-pointer"
                    >
                      <Dices className="w-3.5 h-3.5" />
                      <span>Spin Again</span>
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty-roulette"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full flex items-center justify-between gap-4 text-[#5C524B]"
                >
                  <p className="font-script text-2xl text-[#2A2420]">
                    Spin either button to draw a spot from our group list.
                  </p>
                  <Dices className="w-7 h-7 text-[#C46B4D]/70 shrink-0 hidden sm:block" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Export / Merge Drawer */}
        <AnimatePresence>
          {showShareDrawer && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mt-5"
            >
              <div className="postcard-surface p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#5E8C9A]">
                      Backup &amp; Merge
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-[#2A2420]">
                      Export or Merge Group Spots
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowShareDrawer(false)}
                    className="p-1 text-[#5C524B] hover:text-[#2A2420] cursor-pointer"
                    aria-label="Close sync drawer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCopyListJson}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#2A2420]/25 hover:border-[#2A2420] font-sans text-xs uppercase tracking-[0.14em] text-[#2A2420] cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Copy JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#2A2420]/25 hover:border-[#2A2420] font-sans text-xs uppercase tracking-[0.14em] text-[#2A2420] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .JSON</span>
                  </button>
                </div>

                <div className="space-y-2 pt-2 border-t border-[#2A2420]/10">
                  <label
                    htmlFor="goa-list-import"
                    className="block font-sans text-[10px] uppercase tracking-[0.18em] text-[#5C524B]"
                  >
                    Paste JSON to merge into the shared group list
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <textarea
                      id="goa-list-import"
                      rows={2}
                      value={importText}
                      onChange={(e) => setImportText(e.target.value)}
                      placeholder="Paste copied Goa list JSON here..."
                      className="flex-1 p-2.5 text-xs font-mono bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
                    />
                    <button
                      type="button"
                      onClick={handleImportJson}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#5E8C9A] text-[#FBF7F0] font-sans text-xs uppercase tracking-[0.15em] cursor-pointer shrink-0"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Merge</span>
                    </button>
                  </div>
                </div>

                {shareMessage && (
                  <p className="font-serif italic text-xs text-[#5E8C9A]">{shareMessage}</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add-Place Form */}
        <AnimatePresence>
          {showAddForm && (
            <motion.form
              onSubmit={handleAddPlace}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mt-6"
            >
              <div className="postcard-surface p-5 sm:p-7 space-y-4">
                <div className="flex items-center justify-between border-b border-[#2A2420]/10 pb-3">
                  <div>
                    <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#C46B4D]">
                      New Group Suggestion
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#2A2420]">
                      Add a Place for Everyone
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="p-1.5 text-[#5C524B] hover:text-[#2A2420] cursor-pointer"
                    aria-label="Close form"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="place-name"
                      className="block font-sans text-[10px] uppercase tracking-[0.16em] text-[#5C524B] mb-1.5"
                    >
                      Place Name *
                    </label>
                    <input
                      id="place-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Babka Goa, Anjuna"
                      className="w-full h-10 px-3 text-sm font-serif bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="place-region"
                      className="block font-sans text-[10px] uppercase tracking-[0.16em] text-[#5C524B] mb-1.5"
                    >
                      Coast Section
                    </label>
                    <select
                      id="place-region"
                      value={region}
                      onChange={(e) => setRegion(e.target.value as GoaRegion)}
                      className="w-full h-10 px-3 text-sm font-serif bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
                    >
                      <option value="South Goa">SOUTH GOA — JAN 8</option>
                      <option value="North Goa">NORTH GOA — JAN 9</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="place-category"
                      className="block font-sans text-[10px] uppercase tracking-[0.16em] text-[#5C524B] mb-1.5"
                    >
                      Category
                    </label>
                    <select
                      id="place-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as GoaPlaceCategory)}
                      className="w-full h-10 px-3 text-sm font-serif bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
                    >
                      {GOA_PLACE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="place-maps"
                      className="block font-sans text-[10px] uppercase tracking-[0.16em] text-[#5C524B] mb-1.5"
                    >
                      Google Maps Link
                    </label>
                    <input
                      id="place-maps"
                      type="url"
                      value={mapsUrl}
                      onChange={(e) => setMapsUrl(e.target.value)}
                      placeholder="https://maps.google.com/..."
                      className="w-full h-10 px-3 text-sm font-serif bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="place-budget"
                      className="block font-sans text-[10px] uppercase tracking-[0.16em] text-[#5C524B] mb-1.5"
                    >
                      Estimated Budget
                    </label>
                    <input
                      id="place-budget"
                      type="text"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder="e.g., ₹1,800 for six"
                      className="w-full h-10 px-3 text-sm font-serif bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="place-friend"
                      className="block font-sans text-[10px] uppercase tracking-[0.16em] text-[#5C524B] mb-1.5"
                    >
                      Suggested By
                    </label>
                    <select
                      id="place-friend"
                      value={suggestedBy}
                      onChange={(e) => setSuggestedBy(e.target.value as FriendId)}
                      className="w-full h-10 px-3 text-sm font-serif bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
                    >
                      {FRIENDS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="place-notes"
                      className="block font-sans text-[10px] uppercase tracking-[0.16em] text-[#5C524B] mb-1.5"
                    >
                      Short Note
                    </label>
                    <textarea
                      id="place-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Why we have to go here..."
                      className="w-full p-3 text-sm font-serif bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
                    />
                  </div>

                  <div className="space-y-2">
                    <span className="block font-sans text-[10px] uppercase tracking-[0.16em] text-[#5C524B]">
                      Optional Photo
                    </span>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <label className="inline-flex items-center justify-center gap-1.5 h-10 px-3 bg-[#F5EFE4] hover:bg-[#F3DDA4]/50 border border-[#2A2420]/20 text-xs font-sans uppercase tracking-[0.12em] text-[#2A2420] cursor-pointer shrink-0">
                        <Camera className="w-3.5 h-3.5 text-[#C46B4D]" />
                        <span>Upload Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="url"
                        value={photoUrl.startsWith('data:image/') ? '' : photoUrl}
                        onChange={(e) => setPhotoUrl(e.target.value)}
                        placeholder="...or paste https:// image URL"
                        className="flex-1 h-10 px-3 text-sm font-serif bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
                      />
                    </div>
                  </div>
                </div>

                {formError && (
                  <p className="text-xs font-serif text-[#C46B4D]">{formError}</p>
                )}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2.5 border border-[#2A2420]/20 text-xs font-sans uppercase tracking-[0.16em] text-[#5C524B] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 bg-[#C46B4D] hover:bg-[#b05d41] text-[#FBF7F0] text-xs font-sans uppercase tracking-[0.18em] cursor-pointer"
                  >
                    {submitting ? 'Saving...' : 'Share With Crew'}
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Filter & Sort Bar */}
        <div className="mt-8 pb-4 border-b border-[#2A2420]/10 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5 text-xs font-sans uppercase tracking-[0.18em]">
              {(['All', 'South Goa', 'North Goa'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRegionFilter(r)}
                  className={`pb-1 cursor-pointer transition-colors ${
                    regionFilter === r
                      ? 'text-[#2A2420] font-semibold border-b-2 border-[#C46B4D]'
                      : 'text-[#5C524B] hover:text-[#2A2420]'
                  }`}
                >
                  {r === 'All' ? 'All Coasts' : r}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] font-sans uppercase tracking-[0.14em]">
              <button
                type="button"
                onClick={() => setSortBy((s) => (s === 'popular' ? 'newest' : 'popular'))}
                className={`inline-flex items-center gap-1 cursor-pointer ${
                  sortBy === 'popular'
                    ? 'text-[#C46B4D] font-semibold underline underline-offset-4'
                    : 'text-[#5C524B] hover:text-[#2A2420]'
                }`}
              >
                <Flame className="w-3 h-3" />
                <span>{sortBy === 'popular' ? 'Most Popular' : 'Newest First'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setQuickFilter((prev) => (prev === 'favorites' ? 'all' : 'favorites'))
                }
                className={`inline-flex items-center gap-1 cursor-pointer ${
                  quickFilter === 'favorites'
                    ? 'text-[#C46B4D] font-semibold underline underline-offset-4'
                    : 'text-[#5C524B] hover:text-[#2A2420]'
                }`}
              >
                <Heart className="w-3 h-3" />
                <span>Favourites</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setQuickFilter((prev) => (prev === 'visited' ? 'all' : 'visited'))
                }
                className={`inline-flex items-center gap-1 cursor-pointer ${
                  quickFilter === 'visited'
                    ? 'text-[#7A8E78] font-semibold underline underline-offset-4'
                    : 'text-[#5C524B] hover:text-[#2A2420]'
                }`}
              >
                <Check className="w-3 h-3" />
                <span>Visited</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-serif italic">
            <button
              type="button"
              onClick={() => setCategoryFilter('All')}
              className={`cursor-pointer transition-colors ${
                categoryFilter === 'All'
                  ? 'text-[#2A2420] font-semibold underline underline-offset-4'
                  : 'text-[#5C524B] hover:text-[#2A2420]'
              }`}
            >
              Everything
            </button>
            {GOA_PLACE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`cursor-pointer transition-colors ${
                  categoryFilter === cat
                    ? 'text-[#C46B4D] font-semibold underline underline-offset-4'
                    : 'text-[#5C524B] hover:text-[#2A2420]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* SOUTH GOA — JAN 8 & NORTH GOA — JAN 9 */}
        {filteredAndSortedPlaces.length === 0 ? (
          <div className="py-14 text-center border-b border-[#2A2420]/10">
            <p className="font-display italic text-2xl text-[#2A2420]">
              No spots match this filter yet.
            </p>
            <button
              type="button"
              onClick={() => {
                setRegionFilter('All');
                setCategoryFilter('All');
                setQuickFilter('all');
              }}
              className="mt-3 text-xs font-sans uppercase tracking-[0.16em] text-[#5E8C9A] underline underline-offset-4 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-9 space-y-12">
            {(regionFilter === 'All' || regionFilter === 'South Goa') &&
              southPlaces.length > 0 && (
                <div>
                  <div className="flex items-baseline justify-between border-b border-[#2A2420]/12 pb-2 mb-6">
                    <h3 className="font-display text-3xl font-semibold text-[#2A2420]">
                      SOUTH GOA <span className="italic font-normal text-[#7A8E78]">— JAN 8</span>
                    </h3>
                    <span className="font-script text-xl text-[#5C524B]">
                      {southPlaces.length} {southPlaces.length === 1 ? 'spot' : 'spots'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {southPlaces.map((place, idx) =>
                      renderPlaceCard(place, idx, place.id === topSouthId)
                    )}
                  </div>
                </div>
              )}

            {(regionFilter === 'All' || regionFilter === 'North Goa') &&
              northPlaces.length > 0 && (
                <div>
                  <div className="flex items-baseline justify-between border-b border-[#2A2420]/12 pb-2 mb-6">
                    <h3 className="font-display text-3xl font-semibold text-[#2A2420]">
                      NORTH GOA <span className="italic font-normal text-[#C46B4D]">— JAN 9</span>
                    </h3>
                    <span className="font-script text-xl text-[#5C524B]">
                      {northPlaces.length} {northPlaces.length === 1 ? 'spot' : 'spots'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {northPlaces.map((place, idx) =>
                      renderPlaceCard(place, idx, place.id === topNorthId)
                    )}
                  </div>
                </div>
              )}
          </div>
        )}
      </div>
    </section>
  );
};
