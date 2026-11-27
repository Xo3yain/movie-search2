import { useState, useEffect } from 'react';
import MovieCard from '../components/MovieCard';

const API_KEY = '9d50415c';

function HomePage() {
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const fetchPopular = async () => {
      try {
        const res = await fetch(`https://www.omdbapi.com/?s=Marvel&apikey=${API_KEY}`);
        const data = await res.json();
        if (data.Search) {
          setMovies(data.Search);
          setStatus('success');
        } else {
          setStatus('error');
        }
      } catch (err) {
        setStatus('error');
      }
    };

    fetchPopular();
  }, []);

  if (status === 'loading') return <p>Загрузка подборки...</p>;
  if (status === 'error') return <p>Ошибка загрузки подборки.</p>;

  return (
    <div>
      <h1>Популярные фильмы (Marvel)</h1>
      <div className="movie-list">
        {movies.map(movie => (
          <MovieCard key={movie.imdbID} movie={movie} />
        ))}
      </div>
    </div>
  );
}

export default HomePage;