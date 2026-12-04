import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../components/toast/Toast';
import { useAuth } from '../../contexts/AuthContext';
import { signInWithGoogle } from '../../services/firebase/auth';
import { OrbitXNeonLogo } from '../../components/NeonLogo';
import Footer from '../../components/layout/Footer';
import './Login.css';

const EGG_TRIGGER_CLICKS = 7;
const EGG_CLICK_WINDOW_MS = 600;
const EGG_TOAST_DURATION_MS = 6500;
const SEED_BYTES = [92, 106, 31, 203, 243, 148, 174, 64, 114, 63, 183, 154, 253, 194, 70, 117, 38, 209];
const PAYLOAD_BYTES = [
    36, 18, 189, 24, 113, 162, 9, 126, 41, 217, 151, 59, 219, 120, 216, 36,
    32, 36, 24, 140, 131, 27, 29, 10, 240, 28, 236, 65, 70, 202, 252, 63,
    26, 32, 134, 165, 103, 87, 48, 28, 255, 185, 157, 27, 112, 107, 194, 79,
    109, 196, 24, 230, 227, 223, 61, 45, 21, 83
];

/** Decrypts the destination URI in memory only at navigation time. */
function decodeEggDestination(): string {
    const key = SEED_BYTES.map((v, idx) => v ^ ((idx * 37 + 19) & 255));
    const sbox = Array.from({ length: 256 }, (_, idx) => idx);
    let j = 0;

    for (let i = 0; i < 256; i++) {
        j = (j + sbox[i] + key[i % key.length]) & 255;
        [sbox[i], sbox[j]] = [sbox[j], sbox[i]];
    }

    const plain = new Uint8Array(PAYLOAD_BYTES.length);
    let i = 0;
    j = 0;
    for (let k = 0; k < PAYLOAD_BYTES.length; k++) {
        i = (i + 1) & 255;
        j = (j + sbox[i]) & 255;
        [sbox[i], sbox[j]] = [sbox[j], sbox[i]];
        plain[k] = PAYLOAD_BYTES[k] ^ sbox[(sbox[i] + sbox[j]) & 255];
    }

    return new TextDecoder().decode(plain);
}

export default function Login() {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const { refreshProfile } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [showEasterToast, setShowEasterToast] = useState(false);
    const ambientCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const logoClickCountRef = useRef(0);
    const lastLogoClickRef = useRef(0);
    const easterTimerRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (easterTimerRef.current !== null) {
                window.clearTimeout(easterTimerRef.current);
            }
        };
    }, []);

    const handleGoogleSignIn = async () => {
        setIsLoading(true);

        try {
            const result = await signInWithGoogle();

            if (result.isNewUser) {
                // New user - redirect to signup with prefilled email
                showToast('Please complete your profile to continue.', 'info');
                navigate('/signup', {
                    state: {
                        email: result.email,
                        isGoogleSignup: true
                    }
                });
            } else if (result.profile) {
                // Check if this is first login after signup
                const firstLoginName = localStorage.getItem('orbitx_first_login');

                if (firstLoginName) {
                    // First time login after signup
                    showToast(`Welcome, ${result.profile.firstName}!`, 'success');
                    localStorage.removeItem('orbitx_first_login');
                } else {
                    // Returning user
                    showToast(`Welcome back, ${result.profile.firstName}!`, 'success');
                }

                // Wait for auth state to propagate
                await refreshProfile();

                setTimeout(() => {
                    navigate('/user-dashboard', { replace: true });
                }, 100);
            }
        } catch (error: any) {
            console.error('Google sign-in error:', error);

            if (error.code === 'auth/popup-closed-by-user') {
                // User closed the popup, no need to show error
            } else if (error.code === 'auth/cancelled-popup-request') {
                // Multiple popup requests, ignore
            } else {
                showToast('Failed to sign in with Google. Please try again.', 'error');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handlePasskeySignIn = () => {
        if (typeof window === 'undefined' || !window.PublicKeyCredential) {
            showToast('Passkeys are not supported in this browser. Please continue with Google.', 'error');
            return;
        }
        showToast('Passkey verification requires backend setup. Please continue with Google.', 'info');
    };

    const handleLogoClick = () => {
        const now = performance.now();
        logoClickCountRef.current =
            now - lastLogoClickRef.current <= EGG_CLICK_WINDOW_MS ? logoClickCountRef.current + 1 : 1;
        lastLogoClickRef.current = now;

        if (logoClickCountRef.current >= EGG_TRIGGER_CLICKS) {
            logoClickCountRef.current = 0;
            if (easterTimerRef.current !== null) {
                window.clearTimeout(easterTimerRef.current);
            }
            setShowEasterToast(true);
            easterTimerRef.current = window.setTimeout(() => {
                setShowEasterToast(false);
                easterTimerRef.current = null;
            }, EGG_TOAST_DURATION_MS);
        }
    };

    const handleEasterEggNavigate = () => {
        const target = decodeEggDestination();
        window.open(target, '_blank', 'noopener,noreferrer');
    };

    return (
        <>
            <main className="login-page page-transition">
                <canvas
                    ref={ambientCanvasRef}
                    className="login-ambient-canvas"
                    width={320}
                    height={180}
                    aria-hidden="true"
                />
                <div className="login-ambient-glass" aria-hidden="true" />

                <div className="login-container">
                    <div className="login-header">
                        <div className="login-logo-wrap" onClick={handleLogoClick}>
                            <OrbitXNeonLogo ambientCanvasRef={ambientCanvasRef} />
                        </div>
                        <h1 className="login-title">Welcome to OrbitX</h1>
                        <p className="login-subtitle">Sign in or Create an account to access your dashboard</p>
                    </div>

                    <div className="login-actions-section">
                        <div className="login-auth-buttons">
                            <button
                                type="button"
                                className="login-auth-btn"
                                onClick={handleGoogleSignIn}
                                disabled={isLoading}
                            >
                                <svg viewBox="0 0 24 24" className="login-auth-icon" aria-hidden="true">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                </svg>
                                <span>{isLoading ? 'Please wait...' : 'Continue with Google'}</span>
                            </button>

                            <button
                                type="button"
                                className="login-auth-btn"
                                onClick={handlePasskeySignIn}
                                disabled={isLoading}
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.9"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="login-auth-icon"
                                    aria-hidden="true"
                                >
                                    <circle cx="9" cy="7" r="3.5" />
                                    <path d="M2.5 20v-1.5a4.5 4.5 0 0 1 4.5-4.5h4a4.5 4.5 0 0 1 2 .47" />
                                    <circle cx="17.5" cy="14.5" r="2.75" />
                                    <path d="M17.5 17.25V22m0-2h2.25m-2.25-1.5H19.5" />
                                </svg>
                                <span>Continue with Passkey</span>
                            </button>
                        </div>

                        <p className="login-info">
                            By continuing, you agree to the OrbitX Terms of Service and Privacy Policy.
                        </p>
                    </div>
                </div>
            </main>
            <Footer />

            {showEasterToast &&
                typeof document !== 'undefined' &&
                createPortal(
                    <div className="login-easter-toast" role="status" aria-live="polite">
                        <span className="login-easter-toast__text">Go play GTA VI buddy!</span>
                        <button
                            type="button"
                            className="login-easter-toast__arrow"
                            onClick={handleEasterEggNavigate}
                            aria-label="Open external link"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <line x1="7" y1="17" x2="17" y2="7" />
                                <polyline points="8 7 17 7 17 16" />
                            </svg>
                        </button>
                    </div>,
                    document.body
                )}
        </>
    );
}
