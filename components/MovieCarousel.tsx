import React, { useRef, useState, useEffect } from 'react';
import type { Movie } from '../types';
import MovieCard from './MovieCard';

// Arrow icons
const ChevronLeftIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>;
const ChevronRightIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>;


interface MovieCarouselProps {
    title: string;
    movies: Movie[];
    onMovieClick: (movie: Movie) => void;
}

const MovieCarousel: React.FC<MovieCarouselProps> = ({ title, movies, onMovieClick }) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [showLeftArrow, setShowLeftArrow] = useState(false);
    const [showRightArrow, setShowRightArrow] = useState(false);

    const checkArrows = () => {
        if (scrollContainerRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
            setShowLeftArrow(scrollLeft > 0);
            // Add a small buffer (1px) to handle potential float rounding issues
            setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 1);
        }
    };

    useEffect(() => {
        // A slight delay to ensure the container has been rendered and dimensions are accurate
        const timer = setTimeout(() => {
            checkArrows();
        }, 100);
        
        window.addEventListener('resize', checkArrows);

        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', checkArrows);
        };
    }, [movies]);

    const handleScroll = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const scrollAmount = scrollContainerRef.current.clientWidth * 0.8;
            scrollContainerRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    return (
        <section className="relative group">
            <h3 className="text-xl md:text-2xl font-bold mb-4 text-white px-4 md:px-12">{title}</h3>
            
            {showLeftArrow && (
                 <button 
                    onClick={() => handleScroll('left')}
                    className="absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full transition-opacity duration-300 opacity-0 group-hover:opacity-100"
                    style={{ transform: 'translateY(-30%)' }}
                    aria-label="Geser ke kiri"
                >
                    <ChevronLeftIcon />
                </button>
            )}

            <div 
                ref={scrollContainerRef}
                onScroll={checkArrows}
                className="flex overflow-x-auto space-x-4 pb-4 carousel-scrollbar-hide pl-4 md:pl-12"
            >
                {movies.map(movie => (
                    <MovieCard 
                        key={movie.id} 
                        movie={movie}
                        onClick={() => onMovieClick(movie)}
                    />
                ))}
            </div>

            {showRightArrow && (
                 <button 
                    onClick={() => handleScroll('right')}
                    className="absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full transition-opacity duration-300 opacity-0 group-hover:opacity-100"
                    style={{ transform: 'translateY(-30%)' }}
                    aria-label="Geser ke kanan"
                >
                    <ChevronRightIcon />
                </button>
            )}
        </section>
    );
};

export default MovieCarousel;
