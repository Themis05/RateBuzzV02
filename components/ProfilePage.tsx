import React, { useState, useMemo, useRef } from 'react';
import type { Movie, User, RatedMovie } from '../types';
import MovieCard from './MovieCard';
import ProfilePanel from './ProfilePanel';

interface ProfilePageProps {
    user: User; // The user profile being viewed
    isOwnProfile: boolean;
    allUsers: User[];
    currentUser?: User | null; // The currently logged in user (needed for checking follow status)
    ratedMovies: RatedMovie[];
    watchLaterList: number[];
    allMoviesMap: Map<number, Movie>;
    onMovieClick: (movieId: number) => void;
    onRemoveFromWatchLater: (movieId: number) => void;
    onLogout: () => void;
    onUpdateBio: (newBio: string) => void;
    onUpdateAvatar: (newAvatar: string) => void;
    onUpdateUsername: (newUsername: string) => { success: boolean, message: string };
    onUpdatePassword: (oldPassword: string, newPassword: string) => { success: boolean, message: string };
    onFollowToggle: (targetUserId: string) => void;
    onViewUser: (userId: string) => void;
}

type ActiveTab = 'ratings' | 'watchlist';
type ModalType = 'followers' | 'following' | null;

const PlaceholderAvatar = () => (
    <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-purple-500 bg-gray-700 flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
    </div>
);


const ProfilePage: React.FC<ProfilePageProps> = (props) => {
    const { 
        user, 
        isOwnProfile,
        currentUser,
        ratedMovies, 
        watchLaterList,
        allMoviesMap, 
        onMovieClick,
        onRemoveFromWatchLater,
        onUpdateBio,
        onUpdateAvatar,
        onFollowToggle,
        onViewUser,
        allUsers
    } = props;
    
    const [activeTab, setActiveTab] = useState<ActiveTab>('ratings');
    const [isEditingBio, setIsEditingBio] = useState(false);
    const [bioText, setBioText] = useState(user.bio || '');
    const [newAvatar, setNewAvatar] = useState<string | null>(null);
    const [activeModal, setActiveModal] = useState<ModalType>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const ratedMoviesData = useMemo(() => {
        return ratedMovies
            .map(rated => {
                const movie = allMoviesMap.get(rated.movieId);
                return movie ? { ...movie, userRating: rated.rating } : null;
            })
            .filter((movie): movie is Movie & { userRating: number } => movie !== null)
            .sort((a, b) => b.userRating - a.userRating); // Sort by highest rating
    }, [ratedMovies, allMoviesMap]);

     const watchLaterMoviesData = useMemo(() => {
        return watchLaterList
            .map(movieId => allMoviesMap.get(movieId))
            .filter((movie): movie is Movie => movie !== null);
    }, [watchLaterList, allMoviesMap]);
    
    const handleSaveBio = () => {
        onUpdateBio(bioText);
        setIsEditingBio(false);
    };

    const handleCancelEditBio = () => {
        setBioText(user.bio || ''); 
        setIsEditingBio(false);
    };
    
    const handleAvatarClick = () => {
        if (isOwnProfile) {
            fileInputRef.current?.click();
        }
    };
    
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setNewAvatar(event.target?.result as string);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleSaveAvatar = () => {
        if (newAvatar) {
            onUpdateAvatar(newAvatar);
            setNewAvatar(null);
        }
    };

    const handleCancelAvatarChange = () => {
        setNewAvatar(null);
    };

    const isFollowingUser = currentUser?.following.includes(user.id);

    const tabButtonClasses = (tab: ActiveTab) => 
        `px-6 py-2 rounded-full font-bold transition-colors ${
            activeTab === tab ? 'bg-purple-600 text-white' : 'bg-gray-800 hover:bg-gray-700'
        }`;
        
    const EditIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
        </svg>
    );

    // Prepare list for modal
    const getModalUsers = () => {
        if (activeModal === 'followers') {
            return allUsers.filter(u => user.followers.includes(u.id));
        }
        if (activeModal === 'following') {
            return allUsers.filter(u => user.following.includes(u.id));
        }
        return [];
    };

    return (
        <div className="pt-24 md:pt-32 px-4 md:px-12 pb-12 min-h-screen text-white relative">
            
            {/* Modal for Followers/Following */}
            {activeModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl">
                        <div className="flex items-center justify-between p-4 border-b border-gray-800">
                            <h3 className="text-xl font-bold capitalize">{activeModal}</h3>
                            <button onClick={() => setActiveModal(null)} className="p-1 hover:bg-gray-800 rounded-full transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="overflow-y-auto p-2 flex-grow">
                            {getModalUsers().length > 0 ? (
                                <div className="space-y-2">
                                    {getModalUsers().map(listUser => {
                                        // Check if logged in user is following this person in the list
                                        const isListUserFollowing = currentUser?.following.includes(listUser.id);
                                        const isMe = currentUser?.id === listUser.id;

                                        return (
                                            <div key={listUser.id} className="flex items-center justify-between p-3 hover:bg-gray-800 rounded-lg transition-colors">
                                                <div 
                                                    className="flex items-center gap-3 cursor-pointer overflow-hidden" 
                                                    onClick={() => {
                                                        onViewUser(listUser.id);
                                                        setActiveModal(null);
                                                    }}
                                                >
                                                    <img src={listUser.avatar || 'https://via.placeholder.com/40'} alt={listUser.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
                                                    <span className="font-semibold truncate">{listUser.name}</span>
                                                </div>
                                                {!isMe && currentUser && (
                                                     <button 
                                                        onClick={() => onFollowToggle(listUser.id)}
                                                        className={`px-3 py-1 text-xs font-bold rounded-full transition-colors flex-shrink-0 ${
                                                            isListUserFollowing
                                                                ? 'bg-gray-700 text-white hover:bg-gray-600' 
                                                                : 'bg-purple-600 text-white hover:bg-purple-500'
                                                        }`}
                                                    >
                                                        {isListUserFollowing ? 'Mengikuti' : 'Ikuti'}
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="p-8 text-center text-gray-500">Belum ada pengguna.</div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <div className="max-w-screen-xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
                {/* Left Column: Profile Info & Movie Lists */}
                <div className="md:col-span-2">
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-12">
                         <div className={`relative group ${isOwnProfile ? 'cursor-pointer' : ''}`}>
                            {(newAvatar || user.avatar) ? (
                                <img src={newAvatar || user.avatar} alt={user.name} className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-purple-500 object-cover" />
                            ) : (
                                <PlaceholderAvatar />
                            )}
                            {isOwnProfile && (
                                <>
                                    <button onClick={handleAvatarClick} className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <span className="text-white font-bold text-sm">Ganti Foto</span>
                                    </button>
                                    <input type="file" ref={fileInputRef} onChange={handleImageChange} className="hidden" accept="image/*" />
                                </>
                            )}
                        </div>

                        <div className="text-center md:text-left flex-grow w-full">
                            <div className="flex flex-col md:flex-row md:items-center gap-4 justify-center md:justify-between">
                                <div>
                                    <h1 className="text-3xl md:text-5xl font-extrabold">{user.name}</h1>
                                    <p className="text-gray-400 mt-1">{user.email}</p>
                                </div>
                                {!isOwnProfile && currentUser && (
                                    <button 
                                        onClick={() => onFollowToggle(user.id)}
                                        className={`px-6 py-2 rounded-full font-bold transition-colors ${
                                            isFollowingUser 
                                                ? 'bg-gray-700 text-white hover:bg-gray-600 border border-gray-600' 
                                                : 'bg-purple-600 text-white hover:bg-purple-500'
                                        }`}
                                    >
                                        {isFollowingUser ? 'Mengikuti' : 'Ikuti'}
                                    </button>
                                )}
                            </div>

                             <div className="mt-6 flex justify-center md:justify-start space-x-8">
                                <button onClick={() => setActiveModal('following')} className="text-center md:text-left hover:opacity-80 transition-opacity">
                                    <p className="font-bold text-xl">{user.following.length}</p>
                                    <p className="text-gray-400 text-sm">Mengikuti</p>
                                </button>
                                <button onClick={() => setActiveModal('followers')} className="text-center md:text-left hover:opacity-80 transition-opacity">
                                    <p className="font-bold text-xl">{user.followers.length}</p>
                                    <p className="text-gray-400 text-sm">Pengikut</p>
                                </button>
                            </div>
                            
                             {newAvatar && isOwnProfile && (
                                <div className="flex items-center gap-2 mt-4 justify-center md:justify-start">
                                    <button onClick={handleSaveAvatar} className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                                        Simpan Foto
                                    </button>
                                    <button onClick={handleCancelAvatarChange} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                                        Batal
                                    </button>
                                </div>
                            )}

                            {isEditingBio && isOwnProfile ? (
                                <div className="mt-6">
                                    <textarea
                                        value={bioText}
                                        onChange={(e) => setBioText(e.target.value)}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                                        rows={4}
                                        maxLength={250}
                                        placeholder="Ceritakan tentang diri Anda..."
                                    />
                                    <div className="flex items-center gap-2 mt-2">
                                        <button onClick={handleSaveBio} className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                                            Simpan
                                        </button>
                                        <button onClick={handleCancelEditBio} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                                            Batal
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                 <div className="mt-6">
                                    <p className="text-gray-300 text-lg leading-relaxed">{user.bio || (isOwnProfile ? 'Anda belum memiliki bio.' : 'Pengguna ini belum memiliki bio.')}</p>
                                    {isOwnProfile && (
                                        <button 
                                            onClick={() => {
                                                setBioText(user.bio || '');
                                                setIsEditingBio(true);
                                            }} 
                                            className="mt-2 text-sm font-semibold text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1 mx-auto md:mx-0"
                                        >
                                            <EditIcon />
                                            <span>Edit Bio</span>
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center justify-center md:justify-start space-x-4 mb-8 border-b border-gray-800 pb-4">
                        <button onClick={() => setActiveTab('ratings')} className={tabButtonClasses('ratings')}>
                            Peringkat ({ratedMoviesData.length})
                        </button>
                        <button onClick={() => setActiveTab('watchlist')} className={tabButtonClasses('watchlist')}>
                            Daftar Tonton ({watchLaterMoviesData.length})
                        </button>
                    </div>

                    <div>
                        {activeTab === 'ratings' && (
                            <div className="animate-fade-in">
                                 {ratedMoviesData.length > 0 ? (
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12 md:gap-x-8 md:gap-y-16">
                                        {ratedMoviesData.map(movie => (
                                            <MovieCard 
                                                key={movie.id}
                                                movie={movie}
                                                onClick={() => onMovieClick(movie.id)}
                                                userRating={movie.userRating}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-400 text-center py-12 text-lg">Belum ada film yang dinilai.</p>
                                )}
                            </div>
                        )}

                         {activeTab === 'watchlist' && (
                            <div className="animate-fade-in">
                                {watchLaterMoviesData.length > 0 ? (
                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-12 md:gap-x-8 md:gap-y-16">
                                        {watchLaterMoviesData.map(movie => (
                                            <MovieCard 
                                                key={movie.id}
                                                movie={movie}
                                                onClick={() => onMovieClick(movie.id)}
                                                onRemove={isOwnProfile ? onRemoveFromWatchLater : undefined}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-400 text-center py-12 text-lg">Daftar tontonan kosong.</p>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column: Settings (Only for own profile) or Search Panel */}
                <div className="md:col-span-1">
                   {isOwnProfile && currentUser && (
                       <ProfilePanel 
                            currentUser={currentUser}
                            allUsers={allUsers}
                            onUpdateUsername={props.onUpdateUsername}
                            onUpdatePassword={props.onUpdatePassword}
                            onFollowToggle={props.onFollowToggle}
                            onLogout={props.onLogout}
                            onViewUser={onViewUser}
                       />
                   )}
                   {!isOwnProfile && (
                       // Simplified panel for viewing others (maybe suggesting similar users in future)
                       <div className="bg-gray-900/30 p-6 rounded-2xl border border-gray-800 sticky top-32">
                           <h3 className="font-bold text-gray-400 uppercase text-sm mb-4">Tentang Pengguna</h3>
                           <div className="space-y-4 text-sm text-gray-300">
                               <div className="flex justify-between">
                                   <span>Bergabung</span>
                                   <span className="text-white">2024</span>
                               </div>
                               <div className="flex justify-between">
                                   <span>Total Ulasan</span>
                                   <span className="text-white">{ratedMoviesData.length}</span>
                               </div>
                           </div>
                       </div>
                   )}
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
