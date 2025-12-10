import React from 'react';
import type { Movie } from '../types';

interface MovieCardProps {
    movie: Movie;
    onClick: () => void;
    userRating?: number;
    onRemove?: (id: number) => void;
    onToggleWatchlist?: (id: number) => void;
    isWatchlisted?: boolean;
}

const StarIcon = ({ filled }: { filled: boolean }) => (
    <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
);


const MovieCard: React.FC<MovieCardProps> = ({ movie, onClick, userRating, onRemove, onToggleWatchlist, isWatchlisted }) => {
    const handleActionClick = (e: React.MouseEvent, action: (id: number) => void) => {
        e.stopPropagation();
        action(movie.id);
    };
    
    return (
        <div className="relative group w-36 md:w-48 flex-shrink-0 cursor-pointer" onClick={onClick}>
            <div className="aspect-[2/3] rounded-lg overflow-hidden relative shadow-lg hover:shadow-2xl transition-shadow duration-300">
                <img 
                    src={movie.posterUrl} 
                    alt={movie.title} 
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                 {onToggleWatchlist && (
                    <button 
                        onClick={(e) => handleActionClick(e, onToggleWatchlist)}
                        className={`absolute top-2 right-2 z-10 rounded-full p-1 text-xs opacity-0 group-hover:opacity-100 transition-all hover:scale-110 ${isWatchlisted ? 'bg-purple-600 text-white' : 'bg-black/60 backdrop-blur-sm text-white'}`}
                        aria-label={isWatchlisted ? "Hapus dari daftar tonton" : "Tambah ke daftar tonton"}
                    >
                        {isWatchlisted 
                            ? <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                            : <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
                        }
                    </button>
                )}
            </div>
            <div className="mt-2">
                <h4 className="text-sm font-bold text-white truncate group-hover:text-purple-300">{movie.title}</h4>
                <div className="flex items-center justify-between text-xs text-gray-400 mt-1">
                    <span>{movie.year}</span>
                     <div className="flex items-center gap-1">
                        <StarIcon filled={true} />
                        <span>{movie.rating.toFixed(1)}</span>
                    </div>
                </div>
                {userRating && (
                    <div className="mt-1 text-xs font-bold text-yellow-400">
                        Peringkat Anda: {userRating}/10
                    </div>
                )}
            </div>
            {onRemove && (
                 <button 
                    onClick={(e) => handleActionClick(e, onRemove)}
                    className="absolute top-2 right-2 z-10 bg-red-600/80 text-white rounded-full p-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                    aria-label="Hapus dari daftar"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            )}
        </div>
    );
};

export default MovieCard;
