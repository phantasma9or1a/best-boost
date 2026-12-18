import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';

export default function App() {
  return (
    <div className="app-shell">
      <div className="ambient" aria-hidden="true">
        <span className="ambient-blob ambient-magenta" />
        <span className="ambient-blob ambient-teal" />
        <span className="ambient-grid" />
      </div>
      <Navbar />
      <main id="main" className="app-main">
        <Home />
      </main>
      <Footer />
    </div>
  );
}
