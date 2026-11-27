import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';

const HomePage = lazy(() => import('./pages/HomePage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const MovieDetailsPage = lazy(() => import('./pages/MovieDetailsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage')); // (п. 2 доп. заданий)

function App() {
  return (
    <div className="app">
      <Navbar />
      <main style={{ marginTop: '20px' }}>
        <Suspense fallback={<p>Загрузка страницы...</p>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/movie/:id" element={<MovieDetailsPage />} />
            <Route path="*" element={<NotFoundPage />} /> {/* Перехват всех несуществующих адресов */}
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}

export default App;