
import React from 'react';
import { WeatherCondition } from './types';

export const WEATHER_THEMES: Record<WeatherCondition, { bg: string, icon: React.ReactNode }> = {
  [WeatherCondition.Sunny]: {
    bg: 'from-orange-400 via-amber-500 to-yellow-600',
    icon: (
      <svg className="w-full h-full text-yellow-300 drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.42 1.42c.39.39 1.02.39 1.41 0s.39-1.02 0-1.41L5.99 4.58zm12.02 12.02a.996.996 0 00-1.41 0 .996.996 0 000 1.41l1.42 1.42c.39.39 1.02.39 1.41 0s.39-1.02 0-1.41l-1.42-1.42zm-1.41-10.6c-.39-.39-1.02-.39-1.41 0l-1.42 1.42a.996.996 0 000 1.41c.39.39 1.02.39 1.41 0l1.42-1.42c.39-.38.39-1.02 0-1.41zM4.58 18.01c-.39.39-.39 1.02 0 1.41l1.42 1.42c.39.39 1.02.39 1.41 0s.39-1.02 0-1.41l-1.42-1.42c-.39-.38-1.03-.38-1.41 0z" />
      </svg>
    )
  },
  [WeatherCondition.Cloudy]: {
    bg: 'from-slate-400 via-gray-500 to-zinc-600',
    icon: (
      <svg className="w-full h-full text-gray-200 drop-shadow-md" fill="currentColor" viewBox="0 0 24 24">
        <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z" />
      </svg>
    )
  },
  [WeatherCondition.Rainy]: {
    bg: 'from-blue-700 via-indigo-800 to-slate-900',
    icon: (
      <svg className="w-full h-full text-blue-300 animate-pulse" fill="currentColor" viewBox="0 0 24 24">
        <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM13 18h-2v4h2v-4zm4-1h-2v4h2v-4zm-8 0H7v4h2v-4z" />
      </svg>
    )
  },
  [WeatherCondition.Stormy]: {
    bg: 'from-purple-900 via-black to-blue-950',
    icon: (
      <svg className="w-full h-full text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
        <path d="M7 11v6h2v-6H7zm4 0v6h2v-6h-2zm4 0v6h2v-6h-2zm2.35-1.96A4.996 4.996 0 0013 4C9.11 4 5.96 6.87 5.17 10.6 2.18 11.23 0 13.85 0 17c0 3.87 3.13 7 7 7h12c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM11 16l-3.5 5H10v3l3.5-5H11v-3z" />
      </svg>
    )
  },
  [WeatherCondition.Snowy]: {
    bg: 'from-cyan-100 via-blue-300 to-slate-400',
    icon: (
      <svg className="w-full h-full text-white" fill="currentColor" viewBox="0 0 24 24">
        <path d="M22 11h-4.17l3.24-3.24-1.41-1.41L13 13.01V7h-2v6.01L4.34 6.35 2.93 7.76 6.17 11H2v2h4.17l-3.24 3.24 1.41 1.41L11 10.99V17h2v-6.01l6.66 6.66 1.41-1.41L17.83 13H22v-2z" />
      </svg>
    )
  },
  [WeatherCondition.Mist]: {
    bg: 'from-zinc-200 via-slate-400 to-stone-500',
    icon: (
      <svg className="w-full h-full text-zinc-100" fill="currentColor" viewBox="0 0 24 24">
        <path d="M18 10h-2V7h-2V4h-2V1h-2v3H6v3H4v3H2v2h2v3h2v3h2v3h2v-3h2v-3h2v-3h2v-2z" />
      </svg>
    )
  }
};
