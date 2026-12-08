import { Routes, Route, Link } from 'react-router-dom';
// Internal
import Home from './pages/Home';
import Paper from './pages/Paper';
import Kalender from './pages/Kalender';
import Dokumentasi from './pages/Dokumentasi';
import ArticleList from './pages/ArticleList';
import ArticleDetail from './pages/ArticleDetail';
import ArticleForm from './pages/ArticleForm';
import PublicLayout from './components/PublicLayout';
import ProtectedRoute from './components/ProtectedRoute';
import AboutPage from './pages/About';
import SekreItems from './pages/Item';

export default function App() {
    return (
        <Routes>

            {/* PUBLIC Route */}
            <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/paper" element={<Paper />} />
                <Route path="/kalender" element={<Kalender />} />
                <Route path="/dokumentasi" element={<Dokumentasi />} />
                <Route path="/item" element={<SekreItems />} />
                <Route path="/berita" element={<ArticleList />} />
                <Route path="/berita/:slug" element={<ArticleDetail />} />

                {/* Fallback 404 Route */}
                <Route
                    path="*"
                    element={
                        <div className="p-12 text-center text-red-500">
                            <h2 className="text-xl font-bold">404 - Halaman Tidak Ditemukan</h2>
                            <Link to="/" className="text-blue-600 underline mt-2 block">
                                Kembali ke Beranda
                            </Link>
                        </div>
                    }
                />
            </Route>

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
                <Route path="/berita/new" element={<ArticleForm />} />
                <Route path="/berita/:slug/edit" element={<ArticleForm />} />
            </Route>
        </Routes>
    );
}