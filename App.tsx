import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import MovieCarousel from './components/MovieCarousel';
import MovieDetail from './components/MovieDetail';
import GenrePage from './components/GenrePage';
import ProfilePage from './components/ProfilePage';
import AllMoviesPage from './components/AllMoviesPage';
import PopularMoviesPage from './components/PopularMoviesPage';
import SignUpPage from './components/SignUpPage';
import LoginPage from './components/LoginPage';
import { fetchTrendingMovies, fetchPopularMovies, fetchTopRatedMovies, fetchNowPlayingMovies, fetchMovieDetails } from './services/tmdb';
import type { Movie, User, RatedMovie } from './types';

type Page = 'home' | 'movieDetail' | 'genres' | 'profile' | 'userProfile' | 'all' | 'popular';
type AuthPage = 'signup' | 'login';

const DUMMY_USER: User = {
    id: 'user-dummy-1',
    name: 'SarahMovieBuff',
    email: 'sarah@ratebuzz.com',
    password: 'password123',
    bio: 'Movie enthusiast. 🎬 Loves psychological thrillers. Favorites: Interstellar, Parasite, Whiplash.',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    following: [],
    followers: [],
    reviews: [
        { movieId: 157336, rating: 10, reviewText: "Mind-blowing masterpiece! Christopher Nolan does it again." }, // Interstellar
        { movieId: 496243, rating: 10, reviewText: "An absolute social commentary masterclass." }, // Parasite
        { movieId: 244786, rating: 9, reviewText: "Intense and terrifyingly brilliant." } // Whiplash
    ],
    watchlist: [27205, 155] // Inception, The Dark Knight
};

function App() {
  const [page, setPage] = useState<Page>('home');
  const [authPage, setAuthPage] = useState<AuthPage>('signup');
  const [history, setHistory] = useState<Page[]>([]);
  
  const [selectedMovieId, setSelectedMovieId] = useState<number | null>(null);
  const [viewingUserId, setViewingUserId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  const [topRatedMovies, setTopRatedMovies] = useState<Movie[]>([]);
  const [nowPlayingMovies, setNowPlayingMovies] = useState<Movie[]>([]);
  const [additionalMovies, setAdditionalMovies] = useState<Movie[]>([]); // For dummy user movies
  
  // These states represent the CURRENTLY LOGGED IN user's data
  const [ratedMovies, setRatedMovies] = useState<RatedMovie[]>([]);
  const [watchLaterList, setWatchLaterList] = useState<number[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [users, setUsers] = useState<User[]>([DUMMY_USER]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  
  const allMoviesMap = useMemo(() => {
    const map = new Map<number, Movie>();
    [...trendingMovies, ...popularMovies, ...topRatedMovies, ...nowPlayingMovies, ...additionalMovies].forEach(movie => {
        if (movie && movie.id) {
          map.set(movie.id, movie);
        }
    });
    return map;
  }, [trendingMovies, popularMovies, topRatedMovies, nowPlayingMovies, additionalMovies]);

  // Sync current user state back to the users array whenever it changes
  useEffect(() => {
    if (currentUser) {
        setUsers(prevUsers => 
            prevUsers.map(u => 
                u.id === currentUser.id 
                    ? { ...currentUser, reviews: ratedMovies, watchlist: watchLaterList } 
                    : u
            )
        );
    }
  }, [ratedMovies, watchLaterList, currentUser?.id]);

  useEffect(() => {
    if (!currentUser) {
        setLoading(false);
        return;
    }

    // Load user specific data into local state when user changes
    setRatedMovies(currentUser.reviews || []);
    setWatchLaterList(currentUser.watchlist || []);

    const fetchInitialData = async () => {
      try {
        setLoading(true);
        const [trending, popular, topRated, nowPlaying] = await Promise.all([
          fetchTrendingMovies(),
          fetchPopularMovies(),
          fetchTopRatedMovies(),
          fetchNowPlayingMovies(),
        ]);
        setTrendingMovies(trending);
        setPopularMovies(popular);
        setTopRatedMovies(topRated);
        setNowPlayingMovies(nowPlaying);

        // Fetch dummy user movies to ensure they appear in profile
        const dummyMovieIds = [157336, 496243, 244786, 27205, 155];
        // We filter out IDs we might already have to save requests, 
        // but for simplicity and guaranteeing data, we just fetch them.
        // In a real app, we'd check the map first.
        try {
            const dummyMoviesData = await Promise.all(dummyMovieIds.map(id => fetchMovieDetails(id)));
            setAdditionalMovies(dummyMoviesData);
        } catch (err) {
            console.error("Failed to fetch dummy movies", err);
        }

      } catch (e) {
        setError("Gagal memuat data film. Silakan coba lagi nanti.");
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, [currentUser?.id]); // Only re-fetch if ID changes to avoid loops

  const handleNavigate = useCallback((newPage: Page) => {
    if (newPage === 'profile' && !currentUser) {
        setCurrentUser(null);
        return;
    }
    if (newPage !== page) {
      setHistory(prev => [...prev, page]);
    }
    setPage(newPage);
    setSelectedMovieId(null);
    setViewingUserId(null);
    if (newPage !== 'all') {
      setSearchQuery(''); 
    }
    window.scrollTo(0, 0);
  }, [currentUser, page]);

  const handleMovieClick = useCallback((movie: Movie) => {
    setHistory(prev => [...prev, page]);
    setSelectedMovieId(movie.id);
    setPage('movieDetail');
    window.scrollTo(0, 0);
  }, [page]);
  
  const handleProfileMovieClick = useCallback((movieId: number) => {
      setHistory(prev => [...prev, page]);
      setSelectedMovieId(movieId);
      setPage('movieDetail');
      window.scrollTo(0, 0);
  }, [page]);

  const handleViewUser = useCallback((userId: string) => {
      if (userId === currentUser?.id) {
          handleNavigate('profile');
      } else {
          setHistory(prev => [...prev, page]);
          setViewingUserId(userId);
          setPage('userProfile');
          window.scrollTo(0, 0);
      }
  }, [page, currentUser, handleNavigate]);
  
  const handleSearch = useCallback((query: string) => {
    setHistory(prev => [...prev, page]);
    setSearchQuery(query);
    setPage('all');
    window.scrollTo(0, 0);
  }, [page]);

  const handleGoBack = useCallback(() => {
      const lastPage = history[history.length - 1];
      if (lastPage) {
          setHistory(prev => prev.slice(0, -1));
          setPage(lastPage);
      } else {
          setPage('home');
      }
      window.scrollTo(0, 0);
  }, [history]);

  const handleReviewSubmit = useCallback((movieId: number, rating: number, reviewText: string) => {
    setRatedMovies(prev => {
        const existingIndex = prev.findIndex(m => m.movieId === movieId);
        const newReview: RatedMovie = { movieId, rating, reviewText };
        if (existingIndex > -1) {
            const updated = [...prev];
            updated[existingIndex] = newReview;
            return updated;
        }
        return [newReview, ...prev];
    });
  }, []);

  const handleToggleWatchLater = useCallback((movieId: number) => {
    setWatchLaterList(prev => 
        prev.includes(movieId) 
            ? prev.filter(id => id !== movieId)
            : [...prev, movieId]
    );
  }, []);

  const handleSignUp = useCallback((username: string, email: string, password: string): {success: boolean, message: string} => {
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        return { success: false, message: "Akun dengan email ini sudah ada." };
    }
    if (users.some(u => u.name.toLowerCase() === username.toLowerCase())) {
        return { success: false, message: "Username ini sudah digunakan." };
    }
    const newUser: User = { 
        id: `user-${Date.now()}`, 
        name: username, 
        email, 
        password,
        bio: '',
        avatar: '',
        following: [],
        followers: [],
        reviews: [],
        watchlist: []
    };
    setUsers(prev => [...prev, newUser]);
    setNotification('Akun berhasil dibuat! Silakan masuk.');
    setAuthPage('login');
    return { success: true, message: "Akun berhasil dibuat!" };
  }, [users]);
  
  const handleLogin = useCallback((emailOrUsername: string, password: string): {success: boolean, message: string} => {
    const user = users.find(u => 
        (u.email.toLowerCase() === emailOrUsername.toLowerCase() || u.name.toLowerCase() === emailOrUsername.toLowerCase()) 
        && u.password === password
    );
    if (user) {
        setCurrentUser(user);
        setPage('home');
        setHistory([]); // Reset history on login
        return { success: true, message: 'Berhasil masuk!' };
    }
    return { success: false, message: 'Kredensial tidak valid. Silakan coba lagi.' };
  }, [users]);

  const handleLogout = useCallback(() => {
      setCurrentUser(null);
      setAuthPage('login');
      setHistory([]); // Reset history on logout
  }, []);

  const handleUpdateBio = useCallback((newBio: string) => {
    if (!currentUser) return;
    setCurrentUser(prev => prev ? { ...prev, bio: newBio } : null);
  }, [currentUser]);

  const handleUpdateAvatar = useCallback((newAvatar: string) => {
    if (!currentUser) return;
    setCurrentUser(prev => prev ? { ...prev, avatar: newAvatar } : null);
  }, [currentUser]);

  const handleUpdateUsername = useCallback((newUsername: string): {success: boolean, message: string} => {
    if (!currentUser) return { success: false, message: "Tidak ada pengguna yang masuk." };
    if (users.some(u => u.name.toLowerCase() === newUsername.toLowerCase() && u.id !== currentUser.id)) {
        return { success: false, message: "Username ini sudah digunakan." };
    }
    setCurrentUser(prev => prev ? { ...prev, name: newUsername } : null);
    return { success: true, message: "Username berhasil diperbarui!" };
  }, [currentUser, users]);

  const handleUpdatePassword = useCallback((oldPassword: string, newPassword: string): {success: boolean, message: string} => {
      if (!currentUser || currentUser.password !== oldPassword) {
          return { success: false, message: "Kata sandi lama salah." };
      }
      setCurrentUser(prev => prev ? { ...prev, password: newPassword } : null);
      return { success: true, message: "Kata sandi berhasil diperbarui!" };
  }, [currentUser]);

  const handleFollowToggle = useCallback((targetUserId: string) => {
      if (!currentUser) return;

      const isFollowing = currentUser.following.includes(targetUserId);
      
      // Update current user's following list
      const updatedCurrentUser = {
          ...currentUser,
          following: isFollowing 
              ? currentUser.following.filter(id => id !== targetUserId)
              : [...currentUser.following, targetUserId]
      };
      setCurrentUser(updatedCurrentUser);

      // Update all users state
      setUsers(prevUsers => {
          return prevUsers.map(user => {
              // Update the current user in the main list
              if (user.id === currentUser.id) return updatedCurrentUser;
              
              // Update the target user's followers list
              if (user.id === targetUserId) {
                  return {
                      ...user,
                      followers: isFollowing
                          ? user.followers.filter(id => id !== currentUser.id)
                          : [...user.followers, currentUser.id]
                  };
              }
              return user;
          });
      });
  }, [currentUser]);

  // Handle redirect if user profile is active but no user ID is selected
  useEffect(() => {
    if (page === 'userProfile' && !viewingUserId) {
        handleNavigate('home');
    }
  }, [page, viewingUserId, handleNavigate]);

  const renderPage = () => {
    switch (page) {
      case 'movieDetail':
        if (!selectedMovieId) {
            return <div className="text-white h-screen flex items-center justify-center">Tidak ada film yang dipilih.</div>;
        }
        return (
            <MovieDetail 
                movieId={selectedMovieId}
                user={currentUser}
                onReviewSubmit={handleReviewSubmit}
                onToggleWatchLater={handleToggleWatchLater}
                userReview={ratedMovies.find(m => m.movieId === selectedMovieId)}
                isWatchlisted={watchLaterList.includes(selectedMovieId)}
                onGoBack={handleGoBack}
            />
        );
      case 'genres':
        return <GenrePage onMovieClick={handleMovieClick} />;
      case 'profile':
        if (!currentUser) return null;
        return <ProfilePage 
                    user={currentUser} // View self
                    isOwnProfile={true}
                    allUsers={users}
                    currentUser={currentUser} // Explicitly pass currentUser
                    ratedMovies={ratedMovies}
                    watchLaterList={watchLaterList}
                    allMoviesMap={allMoviesMap}
                    onMovieClick={handleProfileMovieClick}
                    onRemoveFromWatchLater={handleToggleWatchLater}
                    onLogout={handleLogout}
                    onUpdateBio={handleUpdateBio}
                    onUpdateAvatar={handleUpdateAvatar}
                    onUpdateUsername={handleUpdateUsername}
                    onUpdatePassword={handleUpdatePassword}
                    onFollowToggle={handleFollowToggle}
                    onViewUser={handleViewUser}
                />;
      case 'userProfile':
        if (!viewingUserId) return null;
        const viewedUser = users.find(u => u.id === viewingUserId);
        if (!viewedUser) return <div>User not found</div>;
        
        return <ProfilePage 
                    user={viewedUser} // View other
                    isOwnProfile={false}
                    allUsers={users}
                    currentUser={currentUser} // Pass logged in user for follow check
                    ratedMovies={viewedUser.reviews || []}
                    watchLaterList={viewedUser.watchlist || []}
                    allMoviesMap={allMoviesMap}
                    onMovieClick={handleProfileMovieClick}
                    onRemoveFromWatchLater={() => {}} // Read only
                    onLogout={() => {}} // Read only
                    onUpdateBio={() => {}} // Read only
                    onUpdateAvatar={() => {}} // Read only
                    onUpdateUsername={() => ({success: false, message: ""})} // Read only
                    onUpdatePassword={() => ({success: false, message: ""})} // Read only
                    onFollowToggle={handleFollowToggle}
                    onViewUser={handleViewUser}
                />;
       case 'all':
        return <AllMoviesPage 
                  onMovieClick={handleMovieClick} 
                  initialSearchQuery={searchQuery}
                  watchLaterList={watchLaterList}
                  onToggleWatchLater={handleToggleWatchLater}
                />;
       case 'popular':
        return <PopularMoviesPage onMovieClick={handleMovieClick} />;
      case 'home':
      default:
        if (loading) return <div className="h-screen bg-black flex items-center justify-center text-white">Memuat film...</div>;
        if (error) return <div className="h-screen bg-black flex items-center justify-center text-red-500">{error}</div>;
        if (trendingMovies.length === 0) return <div className="h-screen bg-black flex items-center justify-center text-white">Selamat datang di RateBuzz!</div>;
        
        return (
            <>
                <Hero movie={trendingMovies[0]} onInfoClick={() => handleMovieClick(trendingMovies[0])}/>
                <div className="py-8 md:py-12 space-y-8 md:space-y-12">
                    <MovieCarousel title="Sedang Tren" movies={trendingMovies} onMovieClick={handleMovieClick} />
                    <MovieCarousel title="Paling Populer" movies={popularMovies} onMovieClick={handleMovieClick} />
                    <MovieCarousel title="Rating Tertinggi" movies={topRatedMovies} onMovieClick={handleMovieClick} />
                    <MovieCarousel title="Sedang Tayang" movies={nowPlayingMovies} onMovieClick={handleMovieClick} />
                </div>
            </>
        );
    }
  };

  if (!currentUser) {
    if (authPage === 'login') {
      return <LoginPage onLogin={handleLogin} onNavigateToSignUp={() => setAuthPage('signup')} notification={notification} clearNotification={() => setNotification(null)} />;
    }
    return <SignUpPage onSignUp={handleSignUp} onNavigateToLogin={() => setAuthPage('login')} />;
  }

  return (
    <div className="bg-black text-white min-h-screen">
      <Header onNavigate={handleNavigate} onSearch={handleSearch} currentUser={currentUser} />
      <main>
        {renderPage()}
      </main>
    </div>
  );
}

export default App;