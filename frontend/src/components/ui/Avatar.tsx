'use client';

import { useState } from 'react';
import { roleAccent } from '@/lib/roles';
import { cn } from '@/lib/utils';
import type { Role } from '@/types';

interface AvatarProps {
  name: string;
  photoUrl?: string | null;
  role?: Role | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-24 w-24 text-2xl',
};

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].charAt(0).toUpperCase();
  return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
}

/**
 * Single place that decides "photo vs. initials" so every screen that shows
 * a user (navbar, users list, request detail, etc.) stays in sync the moment
 * someone uploads or removes a profile photo — no per-component fallback logic.
 *
 * Always a fixed-size, circular, clipped box: a broken/404 image must fall
 * back to the initials avatar (via onError) instead of the browser's native
 * broken-image icon + unbounded alt text overflowing the circle.
 */
export function Avatar({ name, photoUrl, role, size = 'sm', className }: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const accentClass = role ? roleAccent(role).avatarClass : 'bg-gray-400 text-white';
  const showImage = !!photoUrl && !imgFailed;

  return (
    <span
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold',
        SIZE_CLASSES[size],
        !showImage && accentClass,
        className
      )}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl}
          alt={name}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}
