import React, { useState } from 'react';
import { FriendCharacter } from '../types';

interface CharacterAvatarProps {
  friend: FriendCharacter;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showName?: boolean;
  className?: string;
  ringColor?: string;
  shape?: 'circle' | 'arch';
}

const SIZE_CLASSES: Record<NonNullable<CharacterAvatarProps['size']>, string> = {
  xs: 'w-9 h-9',
  sm: 'w-12 h-12 sm:w-14 sm:h-14',
  md: 'w-16 h-16 sm:w-20 sm:h-20',
  lg: 'w-20 h-20 sm:w-24 sm:h-24',
  xl: 'w-24 h-24 sm:w-32 sm:h-32',
};

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  friend,
  size = 'md',
  showName = false,
  className = '',
  ringColor,
  shape = 'circle',
}) => {
  const [imgError, setImgError] = useState(false);
  const shapeClass = shape === 'arch' ? 'rounded-t-full rounded-b-lg' : 'rounded-full';

  return (
    <div className={`inline-flex flex-col items-center gap-1.5 ${className}`}>
      <div
        className={`${SIZE_CLASSES[size]} ${shapeClass} overflow-hidden ring-2 ring-[#FBF7F0] shadow-[0_8px_20px_rgba(42,36,32,0.16)] bg-[#F5EFE4] relative shrink-0`}
        style={
          ringColor
            ? { boxShadow: `0 0 0 2px ${ringColor}, 0 8px 20px rgba(42,36,32,0.16)` }
            : undefined
        }
      >
        {!imgError ? (
          <img
            src={friend.avatarUrl}
            alt={`${friend.name} hand-painted portrait`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top select-none sepia-[0.08] contrast-[0.98] saturate-[0.92]"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center font-display font-bold text-[#2A2420] text-lg"
            style={{ backgroundColor: friend.accentColor }}
          >
            {friend.name.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>
      {showName && (
        <span className="font-serif text-xs font-medium tracking-tight whitespace-nowrap text-current">
          {friend.name}
        </span>
      )}
    </div>
  );
};
