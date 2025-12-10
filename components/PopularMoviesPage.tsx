import React, { useState, useEffect } from 'react';
import type { Movie } from '../types';
import { fetchPopularMovies, fetchNowPlayingMovies } from '../services/tmdb';
import MovieCarousel from './MovieCarousel';

interface PopularMoviesPageProps {
    onMovieClick: (movie: Movie) => void;
}

const PopularMoviesPage: React.FC<PopularMoviesPageProps> = ({ onMovieClick }) => {
    const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
    const [nowPlayingMovies, setNowPlayingMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const getMovies = async () => {
            setLoading(true);
            setError(null);
            try {
                const [popular, nowPlaying] = await Promise.all([
                    fetchPopularMovies(),
                    fetchNowPlayingMovies()
                ]);
                setPopularMovies(popular);
                setNowPlayingMovies(nowPlaying);
            } catch (err) {
                setError("Tidak dapat mengambil data film.");
            } finally {
                setLoading(false);
            }
        };
        getMovies();
    }, []);

    if (loading) return <div className="h-screen bg-black flex items-center justify-center text-white">Memuat...</div>;
    if (error) return <div className="h-screen bg-black flex items-center justify-center text-red-500">{error}</div>;

    return (
        <div className="pt-24 md:pt-28 pb-12 min-h-screen">
            <h1 className="text-3xl md:text-4xl font-extrabold mb-8 px-4 md:px-12">Baru dan Populer</h1>
            
             <div className="space-y-8 md:space-y-12">
                <MovieCarousel title="Sedang Populer" movies={popularMovies} onMovieClick={onMovieClick} />
                <MovieCarousel title="Baru Rilis" movies={nowPlayingMovies} onMovieClick={onMovieClick} />
            </div>
        </div>
    );
};

export default PopularMoviesPage;
