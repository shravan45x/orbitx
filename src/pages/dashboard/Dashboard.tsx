import { useState, useEffect } from 'react';
import Footer from '../../components/layout/Footer';
import { useAuth } from '../../contexts/AuthContext';
import './Dashboard.css';

export default function Dashboard() {
    const { user, profile } = useAuth();
    const avatarSrc = profile?.avatar || user?.photoURL || '';
    const [avatarFailed, setAvatarFailed] = useState(false);

    useEffect(() => {
        document.title = 'Dashboard | OrbitX';
    }, []);

    useEffect(() => {
        setAvatarFailed(false);
    }, [avatarSrc]);

    const firstName = profile?.firstName?.trim() || '';
    const lastName = profile?.lastName?.trim() || '';
    const fullName = `${firstName} ${lastName}`.trim() || 'Shrvan';
    const displayName = 'Shrvan';
    const userEmail = profile?.email || user?.email || '';
    const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || 'SH';

    return (
        <div className="dashboard-page page-transition">
            <main className="dashboard-main" aria-label="OrbitX User Dashboard">
                {/* ===== Banner Section ===== */}
                <section className="dashboard-banner" aria-label="Banner Section">
                    <div className="dashboard-banner__media">
                        <img
                            src="/misurina-sunset.jpg"
                            alt="Dashboard banner"
                            className="dashboard-banner__img"
                            loading="eager"
                        />
                    </div>

                    <div className="dashboard-banner__avatar">
                        {avatarSrc && !avatarFailed ? (
                            <img
                                src={avatarSrc}
                                alt={displayName}
                                className="dashboard-banner__avatar-img"
                                referrerPolicy="no-referrer"
                                onError={() => setAvatarFailed(true)}
                            />
                        ) : (
                            <span className="dashboard-banner__avatar-initials" aria-label={fullName}>
                                {initials}
                            </span>
                        )}
                    </div>
                </section>

                {/* ===== User Identity ===== */}
                <section className="dashboard-identity" aria-label="User Identity">
                    <h1 className="dashboard-identity__name">{displayName}</h1>
                    {userEmail && (
                        <p className="dashboard-identity__email">{userEmail}</p>
                    )}
                </section>

                {/* ===== Coming Soon Square Section ===== */}
                <section className="dashboard-coming-soon-wrap" aria-label="Dashboard Status">
                    <div className="dashboard-coming-soon-box">
                        <p className="dashboard-coming-soon-box__text">Complete Dashboard Coming Soon</p>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
}
