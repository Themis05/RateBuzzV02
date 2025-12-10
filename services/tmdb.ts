import { API_TOKEN, BASE_URL, IMAGE_BASE_URL } from '../tmdbConfig';
import type { Movie, Genre, Review, WatchProvider } from '../types';

// Helper to format a single movie object from TMDB API response
const formatMovie = (movie: any, genresMap: Map<number, string>): Movie => {
    const genres = movie.genre_ids?.map((id: number) => genresMap.get(id)).filter(Boolean) as string[] || movie.genres?.map((g: any) => g.name) || [];
    return {
        id: movie.id,
        title: movie.title,
        description: movie.overview,
        posterUrl: movie.poster_path ? `${IMAGE_BASE_URL}w500${movie.poster_path}` : 'https://via.placeholder.com/500x750.png?text=No+Image',
        backdropUrl: movie.backdrop_path ? `${IMAGE_BASE_URL}w1280${movie.backdrop_path}` : 'https://via.placeholder.com/1280x720.png?text=No+Image',
        rating: movie.vote_average,
        year: movie.release_date ? new Date(movie.release_date).getFullYear() : 0,
        genres: genres,
        genre_ids: movie.genre_ids,
        reviews: [], // Will be populated by fetchMovieDetails
        duration: movie.runtime ? `${movie.runtime} min` : undefined,
        whereToWatch: [], // Will be populated by fetchMovieDetails
    };
};


const apiFetch = async (endpoint: string, params: Record<string, string> = {}) => {
    const url = new URL(`${BASE_URL}${endpoint}`);
    url.search = new URLSearchParams(params).toString();
    
    const options = {
        method: 'GET',
        headers: {
            accept: 'application/json',
            Authorization: API_TOKEN
        }
    };

    const response = await fetch(url.toString(), options);
    if (!response.ok) {
        throw new Error(`TMDB API error! status: ${response.status}`);
    }
    return response.json();
};

let genresMap: Map<number, string> = new Map();

export const fetchMovieGenres = async (): Promise<Genre[]> => {
    if (genresMap.size > 0) {
        return Array.from(genresMap, ([id, name]) => ({ id, name }));
    }
    const data = await apiFetch('/genre/movie/list', { language: 'en-US' });
    data.genres.forEach((genre: Genre) => {
        genresMap.set(genre.id, genre.name);
    });
    return data.genres;
};

// Fetch genres on initial load to populate the map
fetchMovieGenres();

export const fetchTrendingMovies = async (): Promise<Movie[]> => {
    await fetchMovieGenres(); // Ensure genres are loaded
    const data = await apiFetch('/trending/movie/week');
    return data.results.map((movie: any) => formatMovie(movie, genresMap));
};

export const fetchPopularMovies = async (page: number = 1): Promise<Movie[]> => {
    await fetchMovieGenres(); // Ensure genres are loaded
    const data = await apiFetch('/movie/popular', { page: String(page), language: 'en-US' });
    return data.results.map((movie: any) => formatMovie(movie, genresMap));
};

export const fetchTopRatedMovies = async (page: number = 1): Promise<Movie[]> => {
    await fetchMovieGenres(); // Ensure genres are loaded
    const data = await apiFetch('/movie/top_rated', { page: String(page), language: 'en-US' });
    return data.results.map((movie: any) => formatMovie(movie, genresMap));
};

export const fetchNowPlayingMovies = async (page: number = 1): Promise<Movie[]> => {
    await fetchMovieGenres(); // Ensure genres are loaded
    const data = await apiFetch('/movie/now_playing', { page: String(page), language: 'en-US' });
    return data.results.map((movie: any) => formatMovie(movie, genresMap));
};


export const fetchMoviesByGenre = async (genreIds: number[], page: number = 1): Promise<Movie[]> => {
    await fetchMovieGenres(); // Ensure genres are loaded
    if (genreIds.length === 0) {
        // Return popular movies if no genre is selected
        return fetchPopularMovies(page);
    }
    const data = await apiFetch('/discover/movie', {
        with_genres: genreIds.join(','),
        page: String(page),
        language: 'en-US',
        sort_by: 'popularity.desc'
    });
    return data.results.map((movie: any) => formatMovie(movie, genresMap));
};

export interface DiscoverFilters {
    sort_by?: string;
    with_genres?: string;
    primary_release_year?: string;
    'vote_average.gte'?: string;
    'vote_average.lte'?: string;
}

export const discoverMovies = async (filters: DiscoverFilters, page: number = 1): Promise<{movies: Movie[], totalPages: number}> => {
    await fetchMovieGenres();
    const params: Record<string, any> = {
        page: String(page),
        language: 'en-US',
        'vote_count.gte': '100', // Filter out movies with very few votes
        ...filters,
    };
    // Clean up empty/default filter values
    Object.keys(params).forEach(key => (params[key] === '' || params[key] === undefined) && delete params[key]);

    const data = await apiFetch('/discover/movie', params);
    return {
        movies: data.results.map((movie: any) => formatMovie(movie, genresMap)),
        totalPages: data.total_pages > 500 ? 500 : data.total_pages, // TMDB limits to 500 pages
    };
};

export const searchMovies = async (query: string, page: number = 1): Promise<{movies: Movie[], totalPages: number}> => {
    await fetchMovieGenres();
    const data = await apiFetch('/search/movie', {
        query,
        page: String(page),
        language: 'en-US',
        include_adult: 'false'
    });
    return {
        movies: data.results.map((movie: any) => formatMovie(movie, genresMap)),
        totalPages: data.total_pages > 500 ? 500 : data.total_pages,
    };
};

export const fetchMovieDetails = async (movieId: number): Promise<Movie> => {
    await fetchMovieGenres();
    const [details, reviewsData, providersData] = await Promise.all([
        apiFetch(`/movie/${movieId}`, { language: 'en-US' }),
        apiFetch(`/movie/${movieId}/reviews`),
        apiFetch(`/movie/${movieId}/watch/providers`)
    ]);

    const movie = formatMovie(details, genresMap);

    movie.reviews = reviewsData.results.map((review: any): Review => ({
        author: review.author,
        text: review.content,
        rating: review.author_details.rating,
    }));

    const providersResult = providersData.results?.ID;
    if (providersResult) {
        const movieLink = providersResult.link || '#';
        const allProviderTypes: any[] = [
            ...(providersResult.flatrate || []),
            ...(providersResult.rent || []),
            ...(providersResult.buy || []),
        ];

        const uniqueProviders = new Map<string, WatchProvider>();
        allProviderTypes.forEach(provider => {
            if (!uniqueProviders.has(provider.provider_name)) {
                uniqueProviders.set(provider.provider_name, {
                    platform: provider.provider_name,
                    url: movieLink,
                });
            }
        });

        movie.whereToWatch = Array.from(uniqueProviders.values());
    }

    return movie;
};