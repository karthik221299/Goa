import React, { useState, useEffect } from 'react';
import { Play, Pause, Upload, ExternalLink, Music2, RotateCcw } from 'lucide-react';
import { roadtripAudio } from '../utils/audio';

export const RoadtripMusicBar: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(roadtripAudio.getIsPlaying());
  const [customFileName, setCustomFileName] = useState<string | null>(null);
  const [playlistUrl, setPlaylistUrl] = useState<string>(() => {
    return localStorage.getItem('goa_playlist_url') || '';
  });
  const [editingLink, setEditingLink] = useState(false);

  useEffect(() => {
    return roadtripAudio.subscribe(() => {
      setIsPlaying(roadtripAudio.getIsPlaying());
    });
  }, []);

  const handleToggle = () => {
    const playing = roadtripAudio.togglePlayback();
    setIsPlaying(playing);
  };

  const handleAudioFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const name = roadtripAudio.loadCustomFile(file);
    setCustomFileName(name);
    roadtripAudio.togglePlayback();
  };

  const handleSavePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('goa_playlist_url', playlistUrl.trim());
    setEditingLink(false);
  };

  const isSafeHttpUrl = (url: string) => {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  };

  return (
    <div className="postcard-surface px-4 py-3 w-full max-w-md mx-auto">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleToggle}
            aria-label={isPlaying ? 'Pause coastal soundtrack' : 'Play coastal soundtrack'}
            className="w-9 h-9 bg-[#C46B4D] hover:bg-[#b05a3d] text-[#FBF7F0] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-sans uppercase tracking-[0.16em] text-[#5C524B]">
              <Music2 className="w-3 h-3 text-[#5E8C9A] shrink-0" />
              <span>Coastal Soundtrack</span>
              <span aria-hidden="true">·</span>
              <span>{isPlaying ? 'Playing' : 'Paused'}</span>
            </div>
            <p className="font-serif italic text-sm text-[#2A2420] truncate">
              {customFileName ? customFileName : 'Warm Breeze Synth Loop'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 font-sans text-[11px]">
          <label className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[#2A2420] border border-[#2A2420]/20 hover:bg-[#F3EBD9]/50 cursor-pointer transition-colors">
            <Upload className="w-3 h-3" />
            <span>Audio</span>
            <input
              type="file"
              accept="audio/*"
              onChange={handleAudioFile}
              className="hidden"
            />
          </label>

          {customFileName && (
            <button
              type="button"
              onClick={() => {
                roadtripAudio.clearCustomTrack();
                setCustomFileName(null);
              }}
              className="p-1.5 text-[#5C524B] border border-[#2A2420]/20 hover:bg-[#F3EBD9]/50 cursor-pointer"
              title="Reset track"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          )}

          {playlistUrl && isSafeHttpUrl(playlistUrl) && !editingLink ? (
            <a
              href={playlistUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#5E8C9A] text-[#FBF7F0]"
            >
              <span>Playlist</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          ) : null}

          <button
            type="button"
            onClick={() => setEditingLink(!editingLink)}
            className="text-[#5C524B] underline underline-offset-4 hover:text-[#2A2420] cursor-pointer"
          >
            {editingLink ? 'Close' : 'Link'}
          </button>
        </div>
      </div>

      {editingLink && (
        <form onSubmit={handleSavePlaylist} className="mt-3 pt-3 border-t border-[#2A2420]/10 flex gap-2">
          <input
            type="url"
            value={playlistUrl}
            onChange={(e) => setPlaylistUrl(e.target.value)}
            placeholder="https://open.spotify.com/playlist/..."
            className="flex-1 min-w-0 px-3 py-1.5 text-xs font-sans bg-[#FBF7F0] border border-[#2A2420]/20 text-[#2A2420]"
          />
          <button
            type="submit"
            className="px-4 py-1.5 text-xs font-sans bg-[#2A2420] text-[#FBF7F0] cursor-pointer"
          >
            Save
          </button>
        </form>
      )}
    </div>
  );
};
