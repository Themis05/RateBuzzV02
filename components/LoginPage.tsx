import React, { useState, useEffect } from 'react';

interface LoginPageProps {
    onLogin: (emailOrUsername: string, password: string) => { success: boolean, message: string };
    onNavigateToSignUp: () => void;
    notification: string | null;
    clearNotification: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onNavigateToSignUp, notification, clearNotification }) => {
    const [emailOrUsername, setEmailOrUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (notification) {
            const timer = setTimeout(() => {
                clearNotification();
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [notification, clearNotification]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const result = onLogin(emailOrUsername, password);
        if (!result.success) {
            setError(result.message);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-black">
            <div className="w-full max-w-md p-8 space-y-6 bg-gray-900/50 rounded-xl shadow-lg border border-gray-800">
                <div className="text-center">
                    <h1 className="text-3xl font-extrabold text-white">Masuk ke RateBuzz</h1>
                    <p className="mt-2 text-gray-400">Selamat datang kembali di komunitas.</p>
                </div>

                {notification && (
                    <div className="bg-green-800/50 border border-green-600 text-green-200 text-sm rounded-lg p-3 text-center">
                        {notification}
                    </div>
                )}
                 {error && <p className="text-red-400 text-sm text-center">{error}</p>}

                <form className="space-y-6" onSubmit={handleSubmit}>
                    <div>
                        <input
                            type="text"
                            placeholder="Username atau Email"
                            value={emailOrUsername}
                            onChange={(e) => setEmailOrUsername(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#E50914] transition-shadow"
                            required
                        />
                    </div>
                    <div>
                        <input
                            type="password"
                            placeholder="Kata Sandi"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#E50914] transition-shadow"
                            required
                        />
                    </div>
                    <div>
                        <button
                            type="submit"
                            className="w-full px-4 py-3 font-bold text-white bg-[#E50914] rounded-xl hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-red-500 transition-all duration-300 shadow-md hover:shadow-lg hover:shadow-red-500/20"
                        >
                            Masuk
                        </button>
                    </div>
                </form>
                <div className="text-center">
                    <p className="text-sm text-gray-400">
                        Belum punya akun?{' '}
                        <button onClick={onNavigateToSignUp} className="font-medium text-red-500 hover:underline">
                            Daftar di sini
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
