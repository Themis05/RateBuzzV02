import React, { useState, useMemo } from 'react';
import type { User } from '../types';

interface ProfilePanelProps {
    currentUser: User;
    allUsers: User[];
    onUpdateUsername: (newUsername: string) => { success: boolean, message: string };
    onUpdatePassword: (oldPassword: string, newPassword: string) => { success: boolean, message: string };
    onFollowToggle: (targetUserId: string) => void;
    onLogout: () => void;
    onViewUser: (userId: string) => void;
}

const ProfilePanel: React.FC<ProfilePanelProps> = ({
    currentUser,
    allUsers,
    onUpdateUsername,
    onUpdatePassword,
    onFollowToggle,
    onLogout,
    onViewUser
}) => {
    // State for account settings
    const [newUsername, setNewUsername] = useState(currentUser.name);
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [settingsMessage, setSettingsMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // State for user search
    const [searchQuery, setSearchQuery] = useState('');

    const filteredUsers = useMemo(() => {
        if (!searchQuery) return [];
        return allUsers.filter(user => 
            user.id !== currentUser.id && 
            user.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [searchQuery, allUsers, currentUser.id]);
    
    const handleUsernameSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (newUsername.length < 3) {
            setSettingsMessage({ type: 'error', text: 'Username harus terdiri dari minimal 3 karakter.' });
            return;
        }
        if (newUsername.includes(' ')) {
            setSettingsMessage({ type: 'error', text: 'Username tidak boleh mengandung spasi.' });
            return;
        }
        const result = onUpdateUsername(newUsername);
        setSettingsMessage({ type: result.success ? 'success' : 'error', text: result.message });
        setTimeout(() => setSettingsMessage(null), 3000);
    };

    const handlePasswordSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword.length < 8) {
            setSettingsMessage({ type: 'error', text: 'Kata sandi baru harus terdiri dari minimal 8 karakter.' });
            return;
        }
        if (newPassword !== confirmPassword) {
            setSettingsMessage({ type: 'error', text: 'Kata sandi baru tidak cocok.' });
            return;
        }
        const result = onUpdatePassword(oldPassword, newPassword);
        setSettingsMessage({ type: result.success ? 'success' : 'error', text: result.message });
        if (result.success) {
            setOldPassword('');
            setNewPassword('');
            setConfirmPassword('');
        }
        setTimeout(() => setSettingsMessage(null), 3000);
    };

    const inputClasses = "w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-shadow";
    const buttonClasses = "w-full px-4 py-2 font-bold text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none transition-colors";

    return (
        <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800 space-y-8 sticky top-28">
            {/* Find Users */}
            <div>
                <h2 className="text-xl font-bold mb-4">Cari Pengguna</h2>
                <input 
                    type="text" 
                    placeholder="Cari pengguna lain..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className={inputClasses}
                />
                {searchQuery && (
                    <div className="mt-4 max-h-60 overflow-y-auto space-y-2">
                        {filteredUsers.length > 0 ? filteredUsers.map(user => {
                            const isFollowing = currentUser.following.includes(user.id);
                            return (
                                <div key={user.id} className="flex items-center justify-between p-3 bg-gray-800 rounded-lg hover:bg-gray-750 transition-colors">
                                    <button 
                                        onClick={() => onViewUser(user.id)}
                                        className="flex items-center gap-3 flex-1 min-w-0 mr-2 text-left group"
                                    >
                                        <img src={user.avatar || 'https://via.placeholder.com/40'} alt={user.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0 border border-transparent group-hover:border-purple-500 transition-colors" />
                                        <div className="min-w-0">
                                            <div className="font-semibold text-sm truncate group-hover:text-purple-400 transition-colors">{user.name}</div>
                                            {user.bio && <div className="text-xs text-gray-400 truncate">{user.bio}</div>}
                                        </div>
                                    </button>
                                    <button 
                                        onClick={() => onFollowToggle(user.id)}
                                        className={`px-3 py-1 text-xs font-bold rounded-full transition-colors flex-shrink-0 ${
                                            isFollowing 
                                                ? 'bg-gray-600 text-white hover:bg-gray-500' 
                                                : 'bg-purple-600 text-white hover:bg-purple-500'
                                        }`}
                                    >
                                        {isFollowing ? 'Mengikuti' : 'Ikuti'}
                                    </button>
                                </div>
                            );
                        }) : (
                            <p className="text-gray-400 text-sm text-center py-2">Pengguna tidak ditemukan.</p>
                        )}
                    </div>
                )}
            </div>

            {/* Account Settings */}
            <div className="pt-8 border-t border-gray-800">
                <h2 className="text-xl font-bold mb-4">Pengaturan Akun</h2>
                {settingsMessage && (
                    <div className={`text-sm rounded-lg p-3 mb-4 text-center ${settingsMessage.type === 'success' ? 'bg-green-800/50 border border-green-600 text-green-200' : 'bg-red-800/50 border border-red-600 text-red-200'}`}>
                        {settingsMessage.text}
                    </div>
                )}
                <form onSubmit={handleUsernameSave} className="space-y-3 mb-6">
                    <div>
                        <label className="text-sm font-semibold text-gray-400">Ubah Username</label>
                        <input type="text" value={newUsername} onChange={e => setNewUsername(e.target.value)} className={inputClasses} />
                    </div>
                    <button type="submit" className={buttonClasses}>Simpan Username</button>
                </form>
                <form onSubmit={handlePasswordSave} className="space-y-3">
                    <h3 className="text-md font-semibold">Ubah Kata Sandi</h3>
                    <div>
                        <input type="password" placeholder="Kata Sandi Lama" value={oldPassword} onChange={e => setOldPassword(e.target.value)} className={inputClasses} />
                    </div>
                    <div>
                        <input type="password" placeholder="Kata Sandi Baru" value={newPassword} onChange={e => setNewPassword(e.target.value)} className={inputClasses} />
                    </div>
                     <div>
                        <input type="password" placeholder="Konfirmasi Kata Sandi Baru" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className={inputClasses} />
                    </div>
                    <button type="submit" className={buttonClasses}>Simpan Kata Sandi</button>
                </form>
            </div>

             {/* Logout Button */}
            <div>
                 <button onClick={onLogout} className="w-full mt-4 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                    Keluar
                </button>
            </div>
        </div>
    );
};

export default ProfilePanel;
