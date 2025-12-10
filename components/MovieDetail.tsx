// FIX: Correctly import useState and useEffect from React.
import React, { useState, useEffect } from 'react';
import type { Movie, User, RatedMovie, Review } from '../types';
import { fetchMovieDetails } from '../services/tmdb';

interface MovieDetailProps {
    movieId: number;
    user: User | null;
    onReviewSubmit: (movieId: number, rating: number, reviewText: string) => void;
    onToggleWatchLater: (movieId: number) => void;
    userReview?: RatedMovie;
    isWatchlisted: boolean;
    onGoBack: () => void;
}

const StarIcon = ({ filled }: { filled: boolean }) => (
    <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
    </svg>
);

const MovieDetail: React.FC<MovieDetailProps> = ({ movieId, user, onReviewSubmit, onToggleWatchLater, userReview, isWatchlisted, onGoBack }) => {
    const [movie, setMovie] = useState<Movie | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [rating, setRating] = useState(userReview?.rating || 0);
    const [reviewText, setReviewText] = useState(userReview?.reviewText || '');
    const [notification, setNotification] = useState<string | null>(null);

    useEffect(() => {
        const getMovieDetails = async () => {
            setLoading(true);
            setError(null);
            try {
                const movieData = await fetchMovieDetails(movieId);
                setMovie(movieData);
            } catch (err) {
                setError("Gagal memuat detail film.");
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        getMovieDetails();
    }, [movieId]);

    useEffect(() => {
        setRating(userReview?.rating || 0);
        setReviewText(userReview?.reviewText || '');
    }, [userReview]);

    const handleReviewFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (rating > 0 && user) {
            const isUpdate = !!userReview;
            onReviewSubmit(movieId, rating, reviewText);
            
            const message = isUpdate ? "Ulasan Anda berhasil diperbarui!" : "Ulasan Anda berhasil dikirim!";
            setNotification(message);
            setTimeout(() => setNotification(null), 3000);

            // Reset form fields after submission
            setRating(0);
            setReviewText('');
        }
    };

    if (loading) {
        return <div className="h-screen flex items-center justify-center bg-black text-white">Memuat detail film...</div>;
    }

    if (error || !movie) {
        return <div className="h-screen flex items-center justify-center bg-black text-red-500">{error || "Film tidak ditemukan."}</div>;
    }
    
    // Combine community reviews with the user's current review
    const communityReviews = movie.reviews?.filter(r => r.author !== user?.name) || [];
    if (user && userReview) {
        const currentUserReviewForDisplay: Review = {
            author: user.name,
            text: userReview.reviewText,
            rating: userReview.rating,
        };
        communityReviews.unshift(currentUserReviewForDisplay);
    }


    return (
        <div>
            {/* Backdrop */}
            <div className="relative h-[40vh] md:h-[60vh] w-full">
                <div className="absolute inset-0">
                    <img src={movie.backdropUrl} alt={movie.title} className="w-full h-full object-cover object-top" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent"></div>
                </div>
                 <button
                    onClick={onGoBack}
                    className="absolute top-24 left-4 md:left-6 z-20 flex items-center gap-2 px-4 py-2 bg-black/50 backdrop-blur-sm hover:bg-black/70 rounded-full text-white font-semibold transition-colors"
                    aria-label="Kembali"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    <span>Kembali</span>
                </button>
            </div>

            {/* Main content */}
            <div className="relative max-w-screen-xl mx-auto px-4 md:px-12 -mt-24 md:-mt-48 pb-16">
                <div className="flex flex-col md:flex-row gap-8 md:gap-12">
                    {/* Details & Review Form */}
                    <div className="flex-grow text-white md:pt-16 order-2 md:order-1">
                        <h1 className="text-4xl md:text-5xl font-extrabold">{movie.title} ({movie.year})</h1>
                        <div className="flex items-center flex-wrap gap-x-4 gap-y-2 mt-4 text-gray-300">
                            {movie.duration && <span>{movie.duration}</span>}
                            {movie.duration && <span>&bull;</span>}
                            <div className="flex items-center gap-1">
                                <StarIcon filled={true} />
                                <span>{movie.rating.toFixed(1)}/10</span>
                            </div>
                            <span>&bull;</span>
                            <span>{movie.genres.join(', ')}</span>
                        </div>
                        <p className="mt-6 text-gray-200 max-w-3xl">{movie.description}</p>
                        
                        <div className="mt-8">
                            <button
                                onClick={() => onToggleWatchLater(movie.id)}
                                className={`flex items-center gap-2 font-bold py-3 px-6 rounded-lg transition-colors ${isWatchlisted ? 'bg-purple-600 hover:bg-purple-700' : 'bg-gray-700 hover:bg-gray-600'}`}
                            >
                                {isWatchlisted ? '✓ Ditambahkan ke Daftar Tonton' : '+ Tambahkan ke Daftar Tonton'}
                            </button>
                        </div>

                        {/* Review Form */}
                        {user && (
                            <div className="mt-12 p-6 bg-gray-900/50 rounded-lg border border-gray-800">
                                <h3 className="text-2xl font-bold mb-4">Ulasan Anda untuk {movie.title}</h3>
                                {notification && (
                                    <div className="mb-4 bg-green-800/50 border border-green-600 text-green-200 text-sm rounded-lg p-3 text-center">
                                        {notification}
                                    </div>
                                )}
                                <form onSubmit={handleReviewFormSubmit}>
                                    <div className="mb-4">
                                        <label className="block text-lg font-semibold mb-2">Peringkat</label>
                                        <div className="flex space-x-1">
                                            {[...Array(10)].map((_, i) => (
                                                <button type="button" key={i} onClick={() => setRating(i + 1)} className="focus:outline-none transform hover:scale-110 transition-transform">
                                                    <svg className={`w-8 h-8 ${i < rating ? 'text-yellow-400' : 'text-gray-600 hover:text-gray-400'}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="mb-4">
                                        <label htmlFor="reviewText" className="block text-lg font-semibold mb-2">Ulasan (opsional)</label>
                                        <textarea
                                            id="reviewText"
                                            value={reviewText}
                                            onChange={(e) => setReviewText(e.target.value)}
                                            placeholder="Bagikan pendapat Anda..."
                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                                            rows={5}
                                        />
                                    </div>
                                    <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed" disabled={rating === 0}>
                                        {userReview ? 'Perbarui Ulasan' : 'Kirim Ulasan'}
                                    </button>
                                </form>
                            </div>
                        )}
                         {/* Where to Watch & Community Reviews */}
                         <div className="mt-12">
                             {movie.whereToWatch.length > 0 && (
                                <div className="mb-12">
                                    <h3 className="text-2xl font-bold mb-4">Tonton di</h3>
                                    <div className="flex flex-wrap gap-4">
                                        {movie.whereToWatch.map(provider => (
                                            <a key={provider.platform} href={provider.url} target="_blank" rel="noopener noreferrer" className="bg-gray-800 hover:bg-gray-700 rounded-lg p-3 font-semibold transition-colors">
                                                {provider.platform}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
                            <div>
                                <h3 className="text-2xl font-bold mb-4">Ulasan Komunitas</h3>
                                {communityReviews.length > 0 ? (
                                    <div className="space-y-6">
                                        {communityReviews.slice(0, 5).map((review, index) => (
                                            <div key={index} className="bg-gray-900/50 p-4 rounded-lg border border-gray-800">
                                                <div className="flex items-center justify-between mb-2">
                                                    <p className="font-bold text-lg">{review.author}</p>
                                                    {review.rating && (
                                                        <div className="flex items-center gap-1 text-sm">
                                                            <StarIcon filled={true} />
                                                            <span className="font-bold">{review.rating}/10</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="text-gray-300 whitespace-pre-wrap">{review.text.length > 400 ? `${review.text.substring(0, 400)}...` : review.text}</p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-400">Belum ada ulasan dari komunitas. Jadilah yang pertama!</p>
                                )}
                            </div>
                        </div>
                    </div>

                     {/* Poster */}
                    <div className="w-56 md:w-80 flex-shrink-0 mx-auto md:mx-0 order-1 md:order-2">
                         <div className="md:sticky md:top-28">
                            <img src={movie.posterUrl} alt={movie.title} className="rounded-lg shadow-2xl w-full" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MovieDetail;