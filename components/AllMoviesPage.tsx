import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { Movie, Genre } from '../types';
import { discoverMovies, searchMovies, fetchMovieGenres, DiscoverFilters } from '../services/tmdb';
import MovieCard from './MovieCard';

interface AllMoviesPageProps {
    onMovieClick: (movie: Movie) => void;
    initialSearchQuery?: string;
    watchLaterList: number[];
    onToggleWatchLater: (movieId: number) => void;
}

const AllMoviesPage: React.FC<AllMoviesPageProps> = ({ onMovieClick, initialSearchQuery = '', watchLaterList, onToggleWatchLater }) => {
    const [movies, setMovies] = useState<Movie[]>([]);
    const [genres, setGenres] = useState<Genre[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [filters, setFilters] = useState<DiscoverFilters>({ sort_by: 'popularity.desc' });
    const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
    
    // FIX: Initialize useRef with null to provide the expected single argument.
    const observer = useRef<IntersectionObserver | null>(null);
    const lastMovieElementRef = useCallback((node: HTMLDivElement | null) => {
        if (loading) return;
        if (observer.current) observer.current.disconnect();
        observer.current = new IntersectionObserver(entries => {
            if (entries[0]?.isIntersecting && hasMore) {
                setPage(prevPage => prevPage + 1);
            }
        });
        if (node) observer.current.observe(node);
    }, [loading, hasMore]);

    useEffect(() => {
        const loadGenres = async () => {
            try {
                const genresData = await fetchMovieGenres();
                setGenres(genresData);
            } catch (err) {
                console.error("Gagal mengambil genre:", err);
                setError("Tidak dapat memuat pilihan genre.");
            }
        };
        loadGenres();
    }, []);
    
    useEffect(() => {
        setSearchQuery(initialSearchQuery);
        setMovies([]);
        setPage(1);
        setHasMore(true);
    }, [initialSearchQuery]);

    useEffect(() => {
        const fetchMovies = async () => {
            setLoading(true);
            setError(null);
            try {
                let data;
                if (searchQuery) {
                    data = await searchMovies(searchQuery, page);
                } else {
                    data = await discoverMovies(filters, page);
                }
                setMovies(prevMovies => page === 1 ? data.movies : [...prevMovies, ...data.movies]);
                setHasMore(data.totalPages > page);
            } catch (err) {
                setError("Tidak dapat mengambil film.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchMovies();
    }, [filters, page, searchQuery]);

    const handleFilterChange = (newFilters: Partial<DiscoverFilters>) => {
        setFilters(prev => ({ ...prev, ...newFilters }));
        setSearchQuery(''); // Clear search when applying filters
        setMovies([]);
        setPage(1);
        setHasMore(true);
    };
    
    // FIX: The `new Date().getFullYear()` syntax can cause parsing issues. Wrapping `new Date()` in parentheses resolves this ambiguity.
    const currentYear = (new Date()).getFullYear();
    const years = Array.from({ length: 50 }, (_, i) => currentYear - i);

    const selectClasses = "bg-gray-800 text-white rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500";

    return (
        <div className="pt-24 md:pt-28 px-4 md:px-12 pb-12 min-h-screen">
            <div className="mb-8">
                <h1 className="text-3xl md:text-4xl font-extrabold">
                    {searchQuery ? `Hasil Pencarian untuk "${searchQuery}"` : 'Jelajahi Semua Film'}
                </h1>
                {!searchQuery && (
                    <div className="mt-4 flex flex-wrap gap-4 items-center p-4 bg-gray-900/50 rounded-lg">
                        <select onChange={(e) => handleFilterChange({ sort_by: e.target.value })} value={filters.sort_by} className={selectClasses}>
                            <option value="popularity.desc">Popularitas</option>
                            <option value="vote_average.desc">Rating Tertinggi</option>
                            <option value="vote_average.asc">Rating Terendah</option>
                            <option value="primary_release_date.desc">Terbaru</option>
                            <option value="primary_release_date.asc">Terlama</option>
                            <option value="original_title.asc">Judul (A-Z)</option>
                        </select>
                        <select onChange={(e) => handleFilterChange({ with_genres: e.target.value })} value={filters.with_genres} className={selectClasses}>
                            <option value="">Semua Genre</option>
                            {genres.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                        </select>
                         <select onChange={(e) => handleFilterChange({ primary_release_year: e.target.value })} value={filters.primary_release_year} className={selectClasses}>
                            <option value="">Semua Tahun</option>
                            {years.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                         <select onChange={(e) => handleFilterChange({ 'vote_average.gte': e.target.value.split('-')[0], 'vote_average.lte': e.target.value.split('-')[1] })} className={selectClasses}>
                            <option value="0-10">Semua Rating</option>
                            <option value="8-10">8+</option>
                            <option value="6-7.9">6 - 7.9</option>
                            <option value="4-5.9">4 - 5.9</option>
                        </select>
                    </div>
                )}
            </div>
            
            {movies.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                    {movies.map((movie, index) => {
                        const isLastElement = movies.length === index + 1;
                        return (
                            <div ref={isLastElement ? lastMovieElementRef : null} key={`${movie.id}-${index}`}>
                                <MovieCard 
                                    movie={movie}
                                    onClick={() => onMovieClick(movie)}
                                    onToggleWatchlist={onToggleWatchLater}
                                    isWatchlisted={watchLaterList.includes(movie.id)}
                                />
                            </div>
                        );
                    })}
                </div>
            ) : !loading && (
                <div className="text-center py-16"><p className="text-gray-400">Tidak ada film yang ditemukan.</p></div>
            )}
            
            {loading && <div className="text-center py-8"><p className="text-gray-400">Memuat...</p></div>}
            {error && <div className="text-center py-8"><p className="text-red-500">{error}</p></div>}
        </div>
    );
};

export default AllMoviesPage;