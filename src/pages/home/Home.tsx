import { Link } from 'react-router-dom';
import './Home.css';
import Footer from '../../components/layout/Footer';
import ScrollReveal from '../../components/scroll/ScrollReveal';
import AccordionGallery, { type AccordionGalleryItem } from '../../components/gallery/AccordionGallery';

// Authentic OrbitX Archival Assets (High-contrast graphite scientific lithographs)
import orbitxObservatoryStation from '../../assets/images/archival/orbitx-observatory-station.png';
import orbitxOpticsBlueprint from '../../assets/images/archival/orbitx-optics-blueprint.png';
import orbitxPlatePhotometry from '../../assets/images/archival/orbitx-plate-photometry.png';
import orbitxPlateCorona from '../../assets/images/archival/orbitx-plate-corona.png';
import hubblePlateImg from '../../assets/images/archival/raw/hubble.jpg';
import saturnPlateImg from '../../assets/images/archival/raw/saturn.jpg';
import blackHolePlateImg from '../../assets/images/celestial-blackhole.jpg';
import nebulaPlateImg from '../../assets/images/celestial-nebula.jpg';
import coronaPlateImg from '../../assets/images/archival/raw/corona.jpg';

const ALLIANCE_PLATES: AccordionGalleryItem[] = [
    { image: hubblePlateImg, label: 'Hubble', alt: 'Hubble Space Telescope orbital plate' },
    { image: saturnPlateImg, label: 'Saturn', alt: 'Cassini backlit Saturn ring system plate' },
    { image: blackHolePlateImg, label: 'Accretion', alt: 'Relativistic black hole accretion disk plate' },
    { image: nebulaPlateImg, label: 'Nebula', alt: 'Deep space emission nebula pillars plate' },
    { image: coronaPlateImg, label: 'Corona', alt: 'SOHO solar corona emission plate' }
];

export default function Home() {
    return (
        <main className="home-page">
            {/* ===== Archival Hero Section (3-Panel Triptych Layout) ===== */}
            <section className="hero" aria-label="Hero Section">
                <div className="hero__container">
                    <div className="hero__left-col">
                        <ScrollReveal direction="up" duration={0.6}>
                            <p className="hero__micro-quote">
                                A student-led community at ZCOER, bringing curious minds together to explore astronomy and astrophysics.
                            </p>
                        </ScrollReveal>

                        <ScrollReveal direction="up" delay={0.15} duration={0.7}>
                            <div className="hero__headline-block">
                                <h1 className="hero__title">
                                    WE ARE MADE OF QUESTIONS.<br />
                                    THE UNIVERSE IS FULL OF THEM.
                                </h1>
                            </div>
                        </ScrollReveal>

                        <ScrollReveal direction="up" delay={0.25} duration={0.6}>
                            <div className="hero__sub-block">
                                <p className="hero__description">
                                    OrbitX is where curiosity meets the cosmos. We bring students together to explore the universe, understand the science behind it, and discover the wonders of the night sky. Every observation begins with a question. Every question opens a new horizon.
                                </p>
                                <div className="hero__ctas">
                                    <Link to="/about" className="hero__cta hero__cta--primary">
                                        Explore OrbitX
                                    </Link>
                                    <Link to="/login" className="hero__cta hero__cta--secondary">
                                        Sign In
                                    </Link>
                                </div>
                            </div>
                        </ScrollReveal>
                    </div>

                    <div className="hero__right-col">
                        <ScrollReveal direction="up" delay={0.12} duration={0.8}>
                            <div className="hero__triptych-frame">
                                <picture>
                                    <source media="(max-width: 768px)" srcSet="/hero_section_mobile_view.png" />
                                    <img
                                        src="/hero_section.png"
                                        alt="OrbitX deep space exploration"
                                        className="hero__triptych-img"
                                        loading="eager"
                                    />
                                </picture>
                            </div>
                        </ScrollReveal>
                    </div>
                </div>
            </section>

            {/* ===== Inquiry Section (Segmented Optics Blueprint Background + Dual Plates) ===== */}
            <section className="inquiry" aria-label="Questions Section">
                <div className="inquiry__bg" aria-hidden="true">
                    <img
                        src={orbitxOpticsBlueprint}
                        alt=""
                        className="inquiry__bg-img"
                        loading="lazy"
                    />
                </div>

                <div className="inquiry__container">
                    <div className="inquiry__content-col">
                        <ScrollReveal direction="up" delay={0.1} duration={0.6}>
                            <div className="inquiry__header">
                                <span className="inquiry__tag">CURIOSITY IN ACTION</span>
                                <h2 className="inquiry__title">
                                    “SO, WHAT DO WE DO WITH THE QUESTIONS?”
                                </h2>
                                <p className="inquiry__text">
                                    At OrbitX, curiosity moves beyond the classroom. From weekly astronomy quizzes to conversations over Chai and Cosmos, we create opportunities to learn, exchange ideas, and explore the fascinating world of astronomy and astrophysics together. Bring a question, discover a new perspective, and find a reason to look up.
                                </p>
                            </div>
                        </ScrollReveal>

                        <div className="inquiry__plates-row">
                            <ScrollReveal direction="up" delay={0.18} duration={0.6}>
                                <div className="inquiry__sub-plate">
                                    <img
                                        src={orbitxPlatePhotometry}
                                        alt="High-energy synchrotron core spectral photometry"
                                        className="inquiry__sub-plate-img"
                                    />
                                </div>
                            </ScrollReveal>

                            <ScrollReveal direction="up" delay={0.26} duration={0.6}>
                                <div className="inquiry__sub-plate">
                                    <img
                                        src={orbitxPlateCorona}
                                        alt="Solar corona occultation"
                                        className="inquiry__sub-plate-img"
                                        loading="lazy"
                                    />
                                </div>
                            </ScrollReveal>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== Dedicated Community Stellar Wire Header Section ===== */}
            <section className="wire-divider" aria-label="Community Stellar Transition">
                <div className="wire-divider__container">
                    <ScrollReveal direction="up" duration={0.6}>
                        <div className="spanned-wire-header">
                            <span className="spanned-wire-word">COMMUNITY</span>
                            <div className="spanned-wire-line" aria-hidden="true" />
                            <span className="spanned-wire-word">STELLAR</span>
                        </div>
                    </ScrollReveal>
                </div>
            </section>

            {/* ===== Community Section (Field Station Background) ===== */}
            <section className="synergy" aria-label="Community Section">
                <div className="synergy__bg" aria-hidden="true">
                    <img
                        src={orbitxObservatoryStation}
                        alt=""
                        className="synergy__bg-img"
                        loading="lazy"
                    />
                </div>

                <div className="synergy__container">
                    <div className="synergy__body">
                        <div className="synergy__left">
                            <ScrollReveal direction="up" delay={0.1} duration={0.6}>
                                <span className="synergy__subtag">A COMMUNITY BUILT ON CURIOSITY</span>
                                <h3 className="synergy__heading">
                                    “YOU DON'T EXPLORE ALONE.”
                                </h3>
                                <p className="synergy__description">
                                    The universe is too vast to explore alone. At OrbitX, students come together to share ideas, learn from one another, and discover astronomy beyond the classroom. Through collaborative activities, astronomy discussions, weekly quizzes, and Chai and Cosmos, we make exploration a shared experience.
                                </p>
                                <div className="synergy__actions">
                                    <Link to="/members" className="synergy__link">
                                        MEET THE TEAM <span>→</span>
                                    </Link>
                                </div>
                            </ScrollReveal>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== What's Happening / Currently in Orbit (Cassini Saturn Monument) ===== */}
            <section className="happening" aria-label="What's Happening in Orbit">
                <div className="happening__container">
                    <ScrollReveal direction="up" duration={0.6}>
                        <div className="happening__header-block">
                            <span className="happening__top-badge">ESTABLISHED FOR THE STARS</span>
                            <h2 className="happening__headline">
                                WE HAVE BEEN BUILDING THE HORIZONS OF STUDENT ASTRONOMY FOR <span className="happening__highlight">EVERY GENERATION</span>
                            </h2>
                        </div>
                    </ScrollReveal>

                    <ScrollReveal direction="up" delay={0.12} duration={0.8}>
                        <div className="happening__monument-wrap">
                            <video
                                src="/moon_timelaps.mp4"
                                autoPlay
                                loop
                                muted
                                playsInline
                                disablePictureInPicture
                                tabIndex={-1}
                                aria-hidden="true"
                                className="happening__monument-video"
                            />
                        </div>
                    </ScrollReveal>
                </div>
            </section>

            {/* ===== Credibility & Reach / Our Alliance (5-Plate Archival Strip) ===== */}
            <section className="alliance" aria-label="Our Alliance Section">
                <div className="alliance__container">
                    <div className="alliance__top-row">
                        <ScrollReveal direction="up" duration={0.6}>
                            <p className="alliance__subtext">
                                Their collective passion transforms every campus rooftop into a cosmic window, cultivating timeless fascination and rigorous scientific literacy.
                            </p>
                        </ScrollReveal>
                        <ScrollReveal direction="up" delay={0.1} duration={0.6}>
                            <Link to="/events" className="alliance__archive-link">
                                SEE ARCHIVE ↗
                            </Link>
                        </ScrollReveal>
                    </div>

                    <ScrollReveal direction="up" delay={0.15} duration={0.8}>
                        <div className="alliance__gallery-wrap">
                            <AccordionGallery
                                items={ALLIANCE_PLATES}
                                defaultIndex={2}
                                expandRatio={0.52}
                                trigger="hover"
                                accentColor="#F3EEE3"
                                overlayColor="#000000"
                                textColor="#F3EEE3"
                                grayscale
                                showLabels
                                duration={0.6}
                                ease="power3.out"
                                parallax={0.5}
                                tilt={8}
                                stagger={0.06}
                                height={460}
                                gap={10}
                                radius={4}
                                orientation="horizontal"
                            />
                        </div>
                    </ScrollReveal>

                    <ScrollReveal direction="up" delay={0.2} duration={0.6}>
                        <div className="alliance__stats-bar">
                            <div className="alliance__stat-unit">
                                <strong>1000+</strong>
                                <span>Explorers</span>
                            </div>
                            <span className="alliance__stat-dot">·</span>
                            <div className="alliance__stat-unit">
                                <strong>10+</strong>
                                <span>Departments</span>
                            </div>
                            <span className="alliance__stat-dot">·</span>
                            <div className="alliance__stat-unit">
                                <strong>50+</strong>
                                <span>Members</span>
                            </div>
                            <span className="alliance__stat-dot">·</span>
                            <div className="alliance__stat-unit">
                                <strong>40+</strong>
                                <span>Events</span>
                            </div>
                        </div>
                    </ScrollReveal>

                    <ScrollReveal direction="up" delay={0.25} duration={0.7}>
                        <div className="spanned-wire-header alliance__footer-wire">
                            <span className="spanned-wire-word">OUR</span>
                            <div className="spanned-wire-line" aria-hidden="true" />
                            <span className="spanned-wire-word">ALLIANCE</span>
                        </div>
                        <p className="alliance__coming-soon">COMING SOON</p>
                    </ScrollReveal>
                </div>
            </section>

            <Footer />
        </main>
    );
}
