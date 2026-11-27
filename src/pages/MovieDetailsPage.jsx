import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';

const API_KEY = '9d50415c';

function MovieDetailsPage() {
  const { id } = useParams(); // Получаем ID из URL
  const navigate = useNavigate(); // Для кнопки "Назад"
  const location = useLocation(); // Для быстрого доступа к переданным данным
  
  // Если мы перешли по ссылке, берем инфу из state, иначе null
  const [movie, setMovie] = useState(location.state?.movie || null);
  const [status, setStatus] = useState(location.state?.movie ? 'success' : 'loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    // Если фильм уже есть в state (мы кликнули по карточке), 
    // запрос всё равно нужен, чтобы получить ПОЛНОЕ описание (plot=full)
    const fetchDetails = async () => {
      try {
        const res = await fetch(`https://www.omdbapi.com/?i=${id}&plot=full&apikey=${API_KEY}`);
        const data = await res.json();
        
        if (data.Error) throw new Error(data.Error);
        
        setMovie(data);
        setStatus('success');
      } catch (err) {
        setError(err.message);
        setStatus('error');
      }
    };

    fetchDetails();
  }, [id]);

  if (status === 'loading') return <p>Загрузка деталей...</p>;
  if (status === 'error') return <div className="error"><p>Ошибка: {error}</p></div>;
  if (!movie) return <p>Фильм не найден.</p>;

  return (
    <div className="movie-details">
      <button onClick={() => navigate(-1)} style={{ marginBottom: '20px', cursor: 'pointer' }}>
        ← Назад
      </button>
      
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
        <img 
          src={movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/300x450?text=No+Poster'} 
          alt={movie.Title} 
          style={{ width: '300px', borderRadius: '12px' }} 
        />
        <div>
          <h1>{movie.Title} ({movie.Year})</h1>
          <p><strong>Жанр:</strong> {movie.Genre}</p>
          <p><strong>Режиссер:</strong> {movie.Director}</p>
          <p><strong>Актеры:</strong> {movie.Actors}</p>
          <p><strong>Рейтинг IMDb:</strong> {movie.imdbRating}</p>
          <p><strong>Сюжет:</strong> {movie.Plot}</p>
        </div>
      </div>
    </div>
  );
}

export default MovieDetailsPage;