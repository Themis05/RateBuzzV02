import React, { useState, useEffect } from 'react';
import type { User } from '../types';

type Page = 'home' | 'genres' | 'profile' | 'all' | 'popular';

interface HeaderProps {
    onNavigate: (page: Page) => void;
    onSearch: (query: string) => void;
    currentUser: User;
}

const SearchIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

const Header: React.FC<HeaderProps> = ({ onNavigate, onSearch, currentUser }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearchVisible, setIsSearchVisible] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            onSearch(searchQuery.trim());
            setSearchQuery('');
            setIsSearchVisible(false);
        }
    };

    const handleProfileClick = () => {
        onNavigate('profile');
    }

    return (
        <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-black/80 backdrop-blur-md' : 'bg-transparent'}`}>
            <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    <div className="flex items-center space-x-8">
                        <button onClick={() => onNavigate('home')} className="text-3xl font-extrabold text-white tracking-wider">
                           RateBuzz
                        </button>
                        <nav className="hidden md:flex space-x-6">
                            <button onClick={() => onNavigate('home')} className="text-gray-300 hover:text-white transition-colors font-medium">Beranda</button>
                            <button onClick={() => onNavigate('genres')} className="text-gray-300 hover:text-white transition-colors font-medium">Jelajahi Genre</button>
                            <button onClick={() => onNavigate('popular')} className="text-gray-300 hover:text-white transition-colors font-medium">Baru dan Populer</button>
                            <button onClick={() => onNavigate('all')} className="text-gray-300 hover:text-white transition-colors font-medium">Semua Film</button>
                        </nav>
                    </div>

                    <div className="flex items-center space-x-4">
                        {/* Desktop Search */}
                        <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative mt-1">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari film..."
                                className="bg-gray-800/50 text-white rounded-full py-2 px-4 w-64 focus:w-80 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500 border border-transparent focus:border-purple-500"
                            />
                             <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                                <SearchIcon />
                            </button>
                        </form>

                        {/* Mobile Search Toggle */}
                        <button onClick={() => setIsSearchVisible(!isSearchVisible)} className="md:hidden text-gray-300 hover:text-white">
                            <SearchIcon />
                        </button>

                        <button onClick={handleProfileClick} className="group">
                           <div className="w-12 h-12 rounded-full border-2 border-gray-600 group-hover:border-purple-500 transition-colors flex items-center justify-center">
                                <span className="text-xl font-bold">{currentUser.name.charAt(0).toUpperCase()}</span>
                           </div>
                        </button>
                    </div>
                </div>

                {/* Mobile Search Form */}
                {isSearchVisible && (
                    <div className="md:hidden pb-4">
                        <form onSubmit={handleSearchSubmit} className="relative">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari film..."
                                className="bg-gray-800 text-white rounded-full py-2 px-4 w-full focus:outline-none focus:ring-2 focus:ring-purple-500"
                                autoFocus
                            />
                             <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                                <SearchIcon />
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;
