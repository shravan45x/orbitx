import { useState, useEffect, type FormEvent } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../services/firebase/config';
import { useToast } from '../../components/toast/Toast';
import Footer from '../../components/layout/Footer';
import ScrollReveal from '../../components/scroll/ScrollReveal';
import './Contact.css';

interface FaqItem {
    id: string;
    question: string;
    answer: string;
}

const CONTACT_FAQS: FaqItem[] = [
    {
        id: 'join-orbitx',
        question: 'Who can join OrbitX?',
        answer: 'Any student at Zeal College of Engineering and Research (ZCOER), Pune from any department or year who is curious about astronomy, astrophysics, or space engineering.'
    },
    {
        id: 'prior-experience',
        question: 'Do I need prior astronomy or hardware experience?',
        answer: 'No prior experience is required. We host beginner-friendly observation nights, telescope workshops, and hands-on sessions where members learn together.'
    },
    {
        id: 'apply-events',
        question: 'How do I apply for membership or events?',
        answer: 'Visit the Recruitment page when applications open to join the club, or sign in to your OrbitX portal to register for upcoming workshops and sky-watch sessions.'
    },
    {
        id: 'after-message',
        question: 'What happens after I send a message here?',
        answer: 'Our team reviews your message and replies directly to the email address you provide, typically within 2 to 3 days.'
    },
    {
        id: 'collaborations',
        question: 'Can other clubs or departments collaborate with OrbitX?',
        answer: 'Yes. Share your idea, proposed timeline, and point of contact through this form or email contact.orbitx@zealeducation.com.'
    },
    {
        id: 'location-sessions',
        question: 'Where do OrbitX sessions take place?',
        answer: 'Regular workshops and rooftop observations are held at the ZCOER campus in Narhe, Pune, alongside scheduled off-campus dark-sky excursions.'
    }
];

export default function Contact() {
    const { showToast } = useToast();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [openFaqId, setOpenFaqId] = useState<string | null>(null);

    useEffect(() => {
        document.title = 'Contact | OrbitX';
    }, []);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (isSubmitting) return;

        const cleanName = name.trim();
        const cleanEmail = email.trim();
        const cleanMessage = message.trim();

        if (!cleanName || !cleanEmail || !cleanMessage) {
            showToast('Please fill in your name, email, and message.', 'error');
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(cleanEmail)) {
            showToast('Please enter a valid email address.', 'error');
            return;
        }

        setIsSubmitting(true);

        try {
            const rawKey = `${cleanName.toLowerCase()}:${cleanEmail.toLowerCase()}`;
            let userHash = '';
            try {
                userHash = btoa(unescape(encodeURIComponent(rawKey))).substring(0, 12);
            } catch {
                userHash = rawKey.slice(0, 12);
            }

            let deviceId = localStorage.getItem('orbitx_device_id');
            if (!deviceId) {
                deviceId = Math.random().toString(36).substring(2, 15);
                localStorage.setItem('orbitx_device_id', deviceId);
            }

            const queryId = Math.floor(100000 + Math.random() * 900000);

            await addDoc(collection(db, 'contactMessages'), {
                name: cleanName,
                email: cleanEmail,
                subject: 'Contact Page Inquiry',
                message: cleanMessage,
                userHash,
                deviceId,
                queryId,
                createdAt: serverTimestamp(),
                status: 'unread'
            });

            showToast('Message sent successfully! We will get back to you soon.', 'success');
            setName('');
            setEmail('');
            setMessage('');
        } catch (err) {
            console.error('Failed to send contact message:', err);
            showToast('Unable to send message right now. Please try again later.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="contact-page page-transition">
            <main className="contact-main" aria-label="Contact OrbitX">
                {/* ===== Hero Section ===== */}
                <section className="contact-hero" aria-labelledby="contact-hero-title">
                    <div className="contact-container">
                        <ScrollReveal direction="up" delay={0} duration={0.5}>
                            <span className="contact-hero__badge">
                                <span className="contact-hero__badge-dot" aria-hidden="true" />
                                Get in touch
                            </span>
                        </ScrollReveal>

                        <ScrollReveal direction="up" delay={0.1} duration={0.65}>
                            <h1 id="contact-hero-title" className="contact-hero__title">
                                Got plans? Let&rsquo;s<br />
                                turn them into<br />
                                something real
                            </h1>
                        </ScrollReveal>

                        <ScrollReveal direction="up" delay={0.18} duration={0.6}>
                            <p className="contact-hero__subtitle">
                                Tell us what&rsquo;s on your mind
                            </p>
                        </ScrollReveal>
                    </div>
                </section>

                {/* ===== Contact Details & Message Form Section ===== */}
                <section className="contact-details" aria-label="Contact details and message form">
                    <div className="contact-container">
                        <div className="contact-details__grid">
                            {/* Left Column: Direct Info Card */}
                            <aside className="contact-info-card" aria-label="OrbitX contact information">
                                <div className="contact-info-card__lines">
                                    <a
                                        href="mailto:contact.orbitx@zealeducation.com"
                                        className="contact-info-card__email"
                                    >
                                        contact.orbitx@zealeducation.com
                                    </a>
                                    <p className="contact-info-card__address">
                                        ZCOER Campus, Narhe, Pune, India
                                    </p>
                                </div>
                            </aside>

                            {/* Right Column: Send Us a Message Form */}
                            <div className="contact-form-panel">
                                <h2 className="contact-form-panel__title">Send us a message</h2>

                                <form className="contact-form" onSubmit={handleSubmit} noValidate>
                                    <div className="contact-form__row">
                                        <div className="contact-form__field">
                                            <label htmlFor="contact-name" className="contact-form__label">
                                                Name
                                            </label>
                                            <input
                                                id="contact-name"
                                                type="text"
                                                className="contact-form__input"
                                                placeholder="Jane Smith"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                disabled={isSubmitting}
                                                maxLength={120}
                                                required
                                            />
                                        </div>

                                        <div className="contact-form__field">
                                            <label htmlFor="contact-email" className="contact-form__label">
                                                Email
                                            </label>
                                            <input
                                                id="contact-email"
                                                type="email"
                                                className="contact-form__input"
                                                placeholder="jane@orbitx.zcoer.in"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                disabled={isSubmitting}
                                                maxLength={160}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="contact-form__field">
                                        <label htmlFor="contact-message" className="contact-form__label">
                                            Message
                                        </label>
                                        <textarea
                                            id="contact-message"
                                            className="contact-form__textarea"
                                            placeholder="Tell us about your new idea"
                                            rows={6}
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            disabled={isSubmitting}
                                            maxLength={2500}
                                            required
                                        />
                                    </div>

                                    <div className="contact-form__actions">
                                        <button
                                            type="submit"
                                            className="contact-form__submit"
                                            disabled={isSubmitting}
                                        >
                                            {isSubmitting ? 'Sending...' : 'Submit'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ===== FAQ Section ===== */}
                <section className="contact-faq" aria-labelledby="contact-faq-title">
                    <div className="contact-container">
                        <div className="contact-faq__grid">
                            <div className="contact-faq__intro">
                                <h2 id="contact-faq-title" className="contact-faq__title">
                                    Answers to the<br />
                                    questions we<br />
                                    hear most often.
                                </h2>
                                <span className="contact-faq__eyebrow">FAQ</span>
                            </div>

                            <div className="contact-faq__list">
                                {CONTACT_FAQS.map((item) => {
                                    const isOpen = openFaqId === item.id;
                                    const panelId = `contact-faq-panel-${item.id}`;
                                    return (
                                        <div key={item.id} className="contact-faq__item">
                                            <button
                                                type="button"
                                                className="contact-faq__trigger"
                                                aria-expanded={isOpen}
                                                aria-controls={panelId}
                                                onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                                            >
                                                <span className="contact-faq__question">{item.question}</span>
                                                <svg
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className={`contact-faq__chevron${isOpen ? ' is-open' : ''}`}
                                                    aria-hidden="true"
                                                >
                                                    <polyline points="6 9 12 15 18 9" />
                                                </svg>
                                            </button>
                                            <div
                                                id={panelId}
                                                className={`contact-faq__collapse${isOpen ? ' is-open' : ''}`}
                                                aria-hidden={!isOpen}
                                            >
                                                <div className="contact-faq__answer">
                                                    <p className="contact-faq__answer-text">{item.answer}</p>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </section>

                {/* ===== Campus Location Map ===== */}
                <section className="contact-map" aria-label="Campus Location Map">
                    <div className="contact-container">
                        <div className="contact-map__frame">
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2909.1004240421184!2d73.82559228870227!3d18.44842178988876!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc2be933201c149%3A0x1c055d83993ff72b!2sZeal%20College%20of%20Engineering%20and%20Research!5e1!3m2!1sen!2sus!4v1766668761486!5m2!1sen!2sus"
                                width="100%"
                                height="400"
                                style={{ border: 0, display: 'block' }}
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title="OrbitX Zeal College Location Map"
                            />
                        </div>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
}
