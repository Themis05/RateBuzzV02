// FIX: Define and export interfaces for data structures used in the application.
export interface Genre {
  id: number;
  name: string;
}

export interface Review {
  author: string;
  text: string;
  rating: number | null;
}

export interface WatchProvider {
  platform: string;
  url: string;
}

export interface Movie {
  id: number;
  title: string;
  description: string;
  posterUrl: string;
  backdropUrl: string;
  rating: number;
  year: number;
  genres: string[];
  genre_ids?: number[];
  reviews?: Review[];
  duration?: string;
  whereToWatch: WatchProvider[];
}

export interface RatedMovie {
  movieId: number;
  rating: number;
  reviewText: string;
}

export interface User {
  id: string;
  name: string; // This is the username
  email: string;
  password?: string; // This is for state management, not to be passed around lightly
  bio?: string;
  avatar?: string;
  following: string[]; // Array of user IDs
  followers: string[]; // Array of user IDs
  // Store user-specific data
  reviews?: RatedMovie[]; 
  watchlist?: number[];
}
