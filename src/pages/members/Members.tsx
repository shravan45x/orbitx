import { useEffect } from 'react';
import Footer from '../../components/layout/Footer';
import './Members.css';

export default function Members() {
    useEffect(() => {
        document.title = 'Members | OrbitX';
    }, []);

    return (
        <div className="members-page">
            <main className="members-coming-soon">
                <h1 className="members-coming-soon__text">MEMBERS COMING SOON...</h1>
            </main>
            <Footer />
        </div>
    );
}
