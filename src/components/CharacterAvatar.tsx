import React from 'react';
import { FriendCharacter } from '../types';
import { StorybookCharacterHead } from './StorybookCharacters';

interface CharacterAvatarProps {
  friend: FriendCharacter;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showName?: boolean;
  className?: string;
  ringColor?: string;
}

const PIXEL_SIZE: Record<NonNullable<CharacterAvatarProps['size']>, number> = {
  xs: 26,
  sm: 36,
  md: 48,
  lg: 60,
  xl: 76,
};

const BOX_CLASSES: Record<NonNullable<CharacterAvatarProps['size']>, string> = {
  xs: 'w-8 h-8',
  sm: 'w-11 h-11',
  md: 'w-14 h-14',
  lg: 'w-18 h-18',
  xl: 'w-22 h-22',
};

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  friend,
  size = 'md',
  showName = false,
  className = '',
  ringColor,
}) => {
  return (
    <div className={`inline-flex flex-col items-center gap-1 ${className}`}>
      <div
        className={`${BOX_CLASSES[size]} rounded-full overflow-hidden ring-2 ring-[#FFFDF8] bg-[#F5EFE4] flex items-end justify-center shrink-0 shadow-xs`}
        style={
          ringColor
            ? { boxShadow: `0 0 0 2px ${ringColor}` }
            : undefined
        }
      >
        <StorybookCharacterHead id={friend.id} size={PIXEL_SIZE[size]} />
      </div>
      {showName && (
        <span className="font-script text-sm font-medium tracking-tight whitespace-nowrap text-current">
          {friend.name}
        </span>
      )}
    </div>
  );
};
