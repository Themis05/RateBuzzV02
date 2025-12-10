import React from 'react';
import type { Movie } from '../types';

interface HeroProps {
    movie: Movie;
    onInfoClick: () => void;
}

const Hero: React.FC<HeroProps> = ({ movie, onInfoClick }) => {
    return (
        <div className="relative h-[60vh] md:h-[80vh] w-full">
            <div className="absolute inset-0">
                <img src={movie.backdropUrl} alt={movie.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/30 to-transparent"></div>
            </div>

            <div className="relative z-10 flex flex-col justify-end h-full px-4 md:px-12 pb-16 md:pb-24">
                <div className="max-w-xl">
                    <h2 className="text-4xl md:text-6xl font-extrabold text-white shadow-lg">
                        {movie.title}
                    </h2>
                    <p className="mt-4 text-sm md:text-base text-gray-200 line-clamp-3">
                        {movie.description}
                    </p>
                    <div className="mt-6">
                        <button 
                            onClick={onInfoClick}
                            className="bg-white text-black font-bold py-2 px-6 rounded hover:bg-gray-200 transition-colors">
                            Info Lengkap
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Hero;