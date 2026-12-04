import {
    createContext,
    useContext,
    useEffect,
    useState,
    useRef,
    useCallback,
    type ReactNode
} from 'react';
import { flushSync } from 'react-dom';

export type Theme = 'dark' | 'light';

interface ThemeContextType {
    theme: Theme;
    toggleTheme: () => void;
    setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'orbitx-theme';
const THEME_MANUAL_KEY = 'orbitx-theme-manual';

// Shake detection tuning (60Hz accelerometer friendly)
const SHAKE_SPIKE_THRESHOLD = 11;
const SHAKE_MIN_SPIKE_GAP_MS = 50;
const SHAKE_WINDOW_MS = 700;
const SHAKE_COOLDOWN_MS = 900;

type ViewTransitionLike = {
    ready: Promise<void>;
    finished?: Promise<void>;
    skipTransition?: () => void;
};

function getDeviceTheme(): Theme {
    if (typeof window !== 'undefined' && window.matchMedia) {
        return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    return 'dark';
}

function getInitialTheme(): Theme {
    try {
        const isManual = localStorage.getItem(THEME_MANUAL_KEY) === '1';
        const saved = localStorage.getItem(THEME_STORAGE_KEY);
        if (isManual && (saved === 'light' || saved === 'dark')) {
            return saved;
        }
    } catch {
        // Ignore storage errors
    }
    return getDeviceTheme();
}

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
    const [theme, setThemeState] = useState<Theme>(getInitialTheme);

    const themeRef = useRef<Theme>(theme);
    const activeTransitionRef = useRef<ViewTransitionLike | null>(null);
    const activeAnimationRef = useRef<Animation | null>(null);
    const transitionSeqRef = useRef(0);

    useEffect(() => {
        themeRef.current = theme;
        document.documentElement.setAttribute('data-theme', theme);
        document.body.setAttribute('data-theme', theme);
    }, [theme]);

    // Follow OS/device theme changes automatically while user hasn't manually overridden
    useEffect(() => {
        if (typeof window === 'undefined' || !window.matchMedia) return;
        const mq = window.matchMedia('(prefers-color-scheme: light)');
        const onSchemeChange = (e: MediaQueryListEvent) => {
            try {
                if (localStorage.getItem(THEME_MANUAL_KEY) === '1') return;
            } catch {
                // Ignore
            }
            const nextTheme: Theme = e.matches ? 'light' : 'dark';
            themeRef.current = nextTheme;
            setThemeState(nextTheme);
        };
        mq.addEventListener('change', onSchemeChange);
        return () => mq.removeEventListener('change', onSchemeChange);
    }, []);

    const changeThemeWithTransition = useCallback((nextTheme: Theme) => {
        if (nextTheme === themeRef.current) return;

        themeRef.current = nextTheme;
        try {
            localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
            localStorage.setItem(THEME_MANUAL_KEY, '1');
        } catch {
            // Ignore storage errors
        }

        const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const supportsViewTransitions =
            typeof document !== 'undefined' && 'startViewTransition' in document;

        if (!supportsViewTransitions || isReducedMotion) {
            document.documentElement.setAttribute('data-theme', nextTheme);
            document.body.setAttribute('data-theme', nextTheme);
            setThemeState(nextTheme);
            return;
        }

        // Cancel any in-flight view transition/animation before launching the next smooth reveal
        if (activeAnimationRef.current) {
            try {
                activeAnimationRef.current.cancel();
            } catch {
                // Ignore
            }
            activeAnimationRef.current = null;
        }
        if (activeTransitionRef.current) {
            try {
                activeTransitionRef.current.skipTransition?.();
            } catch {
                // Ignore
            }
            activeTransitionRef.current = null;
        }

        const seq = ++transitionSeqRef.current;
        const x = window.innerWidth / 2;
        const y = 0;
        const endRadius = Math.ceil(Math.hypot(window.innerWidth / 2, window.innerHeight)) + 20;

        try {
            const transition = (
                document as unknown as {
                    startViewTransition: (cb: () => void) => ViewTransitionLike;
                }
            ).startViewTransition(() => {
                flushSync(() => {
                    document.documentElement.setAttribute('data-theme', nextTheme);
                    document.body.setAttribute('data-theme', nextTheme);
                    setThemeState(nextTheme);
                });
            });

            activeTransitionRef.current = transition;

            transition.ready
                .then(() => {
                    if (transitionSeqRef.current !== seq) return;
                    activeAnimationRef.current = document.documentElement.animate(
                        {
                            clipPath: [
                                `circle(0px at ${x}px ${y}px)`,
                                `circle(${endRadius}px at ${x}px ${y}px)`
                            ]
                        },
                        {
                            duration: 650,
                            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                            pseudoElement: '::view-transition-new(root)'
                        }
                    );
                })
                .catch(() => {
                    // Gracefully ignore aborted transitions
                });

            transition.finished
                ?.catch(() => {})
                .finally(() => {
                    if (transitionSeqRef.current === seq) {
                        activeTransitionRef.current = null;
                        activeAnimationRef.current = null;
                    }
                });
        } catch {
            activeTransitionRef.current = null;
            activeAnimationRef.current = null;
            document.documentElement.setAttribute('data-theme', nextTheme);
            document.body.setAttribute('data-theme', nextTheme);
            setThemeState(nextTheme);
        }
    }, []);

    const toggleTheme = useCallback(() => {
        const nextTheme: Theme = themeRef.current === 'dark' ? 'light' : 'dark';
        changeThemeWithTransition(nextTheme);
    }, [changeThemeWithTransition]);

    // Global keyboard shortcut to toggle theme: 'T' (when not typing) or 'Alt + T'
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.repeat) return;

            const target = event.target as HTMLElement | null;
            const isTyping =
                target &&
                (target.tagName === 'INPUT' ||
                    target.tagName === 'TEXTAREA' ||
                    target.tagName === 'SELECT' ||
                    target.isContentEditable);

            const isAltT = event.altKey && (event.key === 't' || event.key === 'T');
            const isKeyT =
                !isTyping &&
                !event.ctrlKey &&
                !event.altKey &&
                !event.metaKey &&
                (event.key === 't' || event.key === 'T');

            if (isAltT || isKeyT) {
                event.preventDefault();
                toggleTheme();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [toggleTheme]);

    // Mobile shake-to-toggle theme via DeviceMotion API
    useEffect(() => {
        if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) return;

        const isMobileOrTouch =
            window.matchMedia('(any-pointer: coarse)').matches ||
            'ontouchstart' in window ||
            navigator.maxTouchPoints > 0 ||
            /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        if (!isMobileOrTouch) return;

        let gravityX = 0;
        let gravityY = 0;
        let gravityZ = 0;
        let prevX = 0;
        let prevY = 0;
        let prevZ = 0;
        let hasBaseline = false;
        let spikeCount = 0;
        let firstSpikeAt = -SHAKE_WINDOW_MS;
        let lastSpikeAt = -SHAKE_MIN_SPIKE_GAP_MS;
        let lastTriggerAt = -SHAKE_COOLDOWN_MS;
        let motionAttached = false;
        let permissionSettled = false;

        const handleDeviceMotion = (event: DeviceMotionEvent) => {
            const pure = event.acceleration;
            const withGrav = event.accelerationIncludingGravity;

            let mag = 0;
            if (pure && pure.x !== null && pure.y !== null && pure.z !== null) {
                mag = Math.hypot(pure.x, pure.y, pure.z);
            } else if (withGrav && withGrav.x !== null && withGrav.y !== null && withGrav.z !== null) {
                const { x, y, z } = withGrav;
                if (!hasBaseline) {
                    gravityX = x;
                    gravityY = y;
                    gravityZ = z;
                    prevX = x;
                    prevY = y;
                    prevZ = z;
                    hasBaseline = true;
                    return;
                }

                // Slow gravity low-pass (alpha=0.94) + sample-to-sample jerk preserves 60Hz wrist shakes
                const alpha = 0.94;
                gravityX = alpha * gravityX + (1 - alpha) * x;
                gravityY = alpha * gravityY + (1 - alpha) * y;
                gravityZ = alpha * gravityZ + (1 - alpha) * z;

                const hpMag = Math.hypot(x - gravityX, y - gravityY, z - gravityZ);
                const jerkMag = Math.hypot(x - prevX, y - prevY, z - prevZ);
                prevX = x;
                prevY = y;
                prevZ = z;

                mag = Math.max(hpMag, jerkMag * 0.85);
            } else {
                return;
            }

            if (mag < SHAKE_SPIKE_THRESHOLD) return;

            const now = performance.now();
            if (now - lastTriggerAt < SHAKE_COOLDOWN_MS) return;
            if (now - lastSpikeAt < SHAKE_MIN_SPIKE_GAP_MS) return;

            lastSpikeAt = now;
            if (now - firstSpikeAt > SHAKE_WINDOW_MS) {
                spikeCount = 1;
                firstSpikeAt = now;
            } else {
                spikeCount += 1;
            }

            if (spikeCount >= 2) {
                spikeCount = 0;
                firstSpikeAt = -SHAKE_WINDOW_MS;
                lastTriggerAt = now;
                toggleTheme();
            }
        };

        const attachMotionListener = () => {
            if (motionAttached) return;
            window.addEventListener('devicemotion', handleDeviceMotion);
            motionAttached = true;
        };

        attachMotionListener();

        const MotionCtor = DeviceMotionEvent as unknown as {
            requestPermission?: () => Promise<'granted' | 'denied'>;
        };

        const cleanupGestureListeners = () => {
            window.removeEventListener('touchend', requestOnGesture);
            window.removeEventListener('click', requestOnGesture);
        };

        // iOS 13+ requires requestPermission() inside a user tap/click gesture
        const requestOnGesture = () => {
            if (permissionSettled || typeof MotionCtor.requestPermission !== 'function') {
                cleanupGestureListeners();
                return;
            }
            MotionCtor.requestPermission()
                .then(state => {
                    permissionSettled = true;
                    cleanupGestureListeners();
                    if (state === 'granted') {
                        attachMotionListener();
                    }
                })
                .catch(() => {
                    // Non-tap gesture (e.g., scroll) or unavailable; keep listener ready for actual tap
                });
        };

        if (typeof MotionCtor.requestPermission === 'function') {
            window.addEventListener('touchend', requestOnGesture, { passive: true });
            window.addEventListener('click', requestOnGesture, { passive: true });
        }

        return () => {
            cleanupGestureListeners();
            if (motionAttached) {
                window.removeEventListener('devicemotion', handleDeviceMotion);
            }
        };
    }, [toggleTheme]);

    const setTheme = useCallback(
        (newTheme: Theme) => {
            changeThemeWithTransition(newTheme);
        },
        [changeThemeWithTransition]
    );

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = (): ThemeContextType => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
