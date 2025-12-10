import React, { useState } from 'react';

interface SignUpPageProps {
    onSignUp: (username: string, email: string, password: string) => { success: boolean, message: string };
    onNavigateToLogin: () => void;
}

const EyeIcon = ({ visible }: { visible: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        {visible ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M3.93 8.29A9.954 9.954 0 012.457 12c1.274 4.057 5.065 7 9.543 7a10.025 10.025 0 005.302-1.527" />
        )}
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M1.5 1.5l21 21" />
    </svg>
);


const SignUpPage: React.FC<SignUpPageProps> = ({ onSignUp, onNavigateToLogin }) => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [passwordVisible, setPasswordVisible] = useState(false);

    const validate = () => {
        if (username.length < 3) {
            setError("Username harus memiliki panjang minimal 3 karakter.");
            return false;
        }
        if (username.includes(' ')) {
            setError("Username tidak boleh mengandung spasi.");
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("Silakan masukkan alamat email yang valid.");
            return false;
        }
        if (password.length < 8) {
            setError("Kata sandi harus memiliki panjang minimal 8 karakter.");
            return false;
        }
        return true;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (validate()) {
            const result = onSignUp(username, email, password);
            if (!result.success) {
                setError(result.message);
            }
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-black">
            <div className="w-full max-w-md p-8 space-y-6 bg-gray-900/50 rounded-xl shadow-lg border border-gray-800 relative">
                <div className="text-center pt-4">
                    <h1 className="text-2xl font-extrabold text-white">Buat Akun RateBuzz Anda</h1>
                    <p className="mt-2 text-gray-400">Bergabung dengan komunitas film interaktif kami.</p>
                </div>
                <form className="space-y-6" onSubmit={handleSubmit}>
                    {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                    <div>
                        <input
                            type="text"
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#E50914] transition-shadow"
                            required
                        />
                    </div>
                    <div>
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#E50914] transition-shadow"
                            required
                        />
                    </div>
                    <div className="relative">
                        <input
                            type={passwordVisible ? 'text' : 'password'}
                            placeholder="Kata Sandi"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#E50914] transition-shadow"
                            required
                        />
                         <button
                            type="button"
                            onClick={() => setPasswordVisible(!passwordVisible)}
                            className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500 hover:text-gray-300"
                            aria-label="Tampilkan/Sembunyikan kata sandi"
                        >
                            <EyeIcon visible={!passwordVisible} />
                        </button>
                    </div>
                    <div>
                        <button
                            type="submit"
                            className="w-full px-4 py-3 font-bold text-white bg-[#E50914] rounded-xl hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-red-500 transition-all duration-300 shadow-md hover:shadow-lg hover:shadow-red-500/20"
                        >
                            Daftar
                        </button>
                    </div>
                </form>
                <div className="text-center">
                    <p className="text-sm text-gray-400">
                        Sudah punya akun?{' '}
                        <button onClick={onNavigateToLogin} className="font-medium text-red-500 hover:underline">
                            Masuk di sini
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SignUpPage;