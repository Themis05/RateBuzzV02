import React, { useState, useEffect } from 'react';
import type { Movie, Genre } from '../types';
import { fetchMovieGenres, fetchMoviesByGenre } from '../services/tmdb';
import MovieCard from './MovieCard';

interface GenrePageProps {
    onMovieClick: (movie: Movie) => void;
}

const GenrePage: React.FC<GenrePageProps> = ({ onMovieClick }) => {
    const [genres, setGenres] = useState<Genre[]>([]);
    const [selectedGenreIds, setSelectedGenreIds] = useState<number[]>([]);
    const [filteredMovies, setFilteredMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const getGenres = async () => {
            try {
                const fetchedGenres = await fetchMovieGenres();
                setGenres(fetchedGenres);
            } catch (err) {
                setError("Tidak dapat memuat genre.");
            }
        };
        getGenres();
    }, []);

    useEffect(() => {
        const getMovies = async () => {
            setLoading(true);
            setError(null);
            try {
                const movies = await fetchMoviesByGenre(selectedGenreIds);
                setFilteredMovies(movies);
            } catch (err) {
                setError("Tidak dapat mengambil film untuk genre yang dipilih.");
            } finally {
                setLoading(false);
            }
        };
        getMovies();
    }, [selectedGenreIds]);

    const handleGenreToggle = (genreId: number) => {
        setSelectedGenreIds(prev =>
            prev.includes(genreId)
                ? prev.filter(id => id !== genreId)
                : [...prev, genreId]
        );
    };

    const clearGenres = () => {
        setSelectedGenreIds([]);
    };
    
    const getGenreName = (id: number) => genres.find(g => g.id === id)?.name || '';

    return (
        <div className="pt-24 md:pt-28 px-4 md:px-12 pb-12 min-h-screen">
            <h1 className="text-3xl md:text-4xl font-extrabold mb-6">Jelajahi Berdasarkan Genre</h1>
            
            <div className="flex flex-wrap items-center gap-2 mb-8">
                {genres.map(genre => (
                    <button
                        key={genre.id}
                        onClick={() => handleGenreToggle(genre.id)}
                        className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors duration-200 ${
                            selectedGenreIds.includes(genre.id)
                                ? 'bg-purple-600 text-white'
                                : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                        }`}
                    >
                        {genre.name}
                    </button>
                ))}
                {selectedGenreIds.length > 0 && (
                     <button
                        onClick={clearGenres}
                        className="flex items-center space-x-2 px-4 py-2 text-sm font-semibold rounded-full bg-red-600 hover:bg-red-500 text-white transition-colors"
                    >
                        <span>&times;</span>
                        <span>Hapus</span>
                    </button>
                )}
            </div>
            
            {loading ? (
                <div className="text-center py-16">
                    <p className="text-gray-400">Memuat film...</p>
                </div>
            ) : error ? (
                 <div className="text-center py-16">
                    <p className="text-red-500">{error}</p>
                </div>
            ) : filteredMovies.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                     {filteredMovies.map(movie => (
                        <MovieCard 
                            key={movie.id} 
                            movie={movie}
                            onClick={() => onMovieClick(movie)}
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <p className="text-gray-400">Tidak ada film yang ditemukan untuk genre yang dipilih.</p>
                </div>
            )}
        </div>
    );
};

export default GenrePage;
