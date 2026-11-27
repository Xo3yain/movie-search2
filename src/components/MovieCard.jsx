import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const API_KEY = '9d50415c';
const plotCache = new Map();

function MovieCard({ movie }) {
  const posterUrl =
    movie.Poster !== 'N/A'
      ? movie.Poster
      : 'https://via.placeholder.com/300x450?text=No+Poster';

  const [plot, setPlot] = useState(() => plotCache.get(movie.imdbID) || null);
  const [plotLoading, setPlotLoading] = useState(!plotCache.has(movie.imdbID));
  const [plotError, setPlotError] = useState(null);

  useEffect(() => {
    if (plotCache.has(movie.imdbID)) {
      setPlot(plotCache.get(movie.imdbID));
      setPlotLoading(false);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    const fetchPlot = async () => {
      setPlotLoading(true);
      setPlotError(null);

      try {
        const res = await fetch(
          `https://www.omdbapi.com/?i=${encodeURIComponent(
            movie.imdbID
          )}&plot=short&apikey=${API_KEY}`,
          { signal: controller.signal }
        );

        if (!res.ok) throw new Error('Ошибка сети');

        // Пытаемся прочитать JSON
        const data = await res.json();

        if (data.Error) {
          throw new Error(data.Error);
        }

        // Защита от undefined
        const text = data.Plot && data.Plot !== 'N/A' ? data.Plot : 'Описание отсутствует.';
        plotCache.set(movie.imdbID, text);

        if (!cancelled) {
          setPlot(text);
          setPlotLoading(false);
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (!cancelled) {
          setPlotError(err.message);
          setPlotLoading(false);
        }
      }
    };

    fetchPlot();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [movie.imdbID]);

  return (
    <article className="movie-card">
      <Link 
        to={`/movie/${movie.imdbID}`} 
        state={{ movie }} 
        style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
      >
        <img src={posterUrl} alt={movie.Title} />
        <h3>{movie.Title}</h3>
        <p>
          <strong>Год:</strong> {movie.Year}
        </p>

        {plotLoading && (
          <div className="plot-spinner">
            <span className="spinner" /> Загрузка описания...
          </div>
        )}
        {!plotLoading && plotError && (
          <p className="plot-error">Не удалось загрузить описание</p>
        )}
        {!plotLoading && plot && <p className="plot">{plot}</p>}
      </Link>
    </article>
  );
}

export default MovieCard;