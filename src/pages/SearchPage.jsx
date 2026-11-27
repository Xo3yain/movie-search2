import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import MovieCard from '../components/MovieCard'; // Правильный путь к компоненту

const API_KEY = '9d50415c';
const HISTORY_KEY = 'movieSearchHistory';
const HISTORY_LIMIT = 5;

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || ''; 
  const [query, setQuery] = useState(urlQuery);
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);

  // Пагинация: текущая страница и общее число результатов
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  // Запрос, по которому реально выполнен поиск (для пагинации)
  const [lastQuery, setLastQuery] = useState('');

  // Фильтрация по году (на клиенте)
  const [yearFrom, setYearFrom] = useState('');
  const [yearTo, setYearTo] = useState('');

  // История поиска (localStorage)
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Сохраняем историю в localStorage при каждом изменении
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // localStorage может быть недоступен — молча игнорируем
    }
  }, [history]);

  useEffect(() => {
    if (urlQuery) {
      setLastQuery(urlQuery);
      fetchMovies(urlQuery, 1);
    }
  }, [urlQuery]);
  // Функция запроса к OMDb с поддержкой страницы
  const fetchMovies = async (searchQuery, pageNum = 1) => {
    setStatus('loading');
    setError(null);

    try {
      const res = await fetch(
        `https://www.omdbapi.com/?s=${encodeURIComponent(
          searchQuery
        )}&page=${pageNum}&apikey=${API_KEY}`
      );

      if (!res.ok) throw new Error('Ошибка сети');

      const data = await res.json();

      if (data.Error) {
        // OMDb возвращает { Error: "String" }, если ничего не найдено
        setMovies([]);
        setTotalResults(0);
        setStatus('error');
        setError('Ничего не найдено');
        return;
      }

      setMovies(data.Search || []);
      setTotalResults(Number(data.totalResults) || 0);
      setStatus('success');
    } catch (err) {
      setMovies([]);
      setTotalResults(0);
      setStatus('error');
      setError(err.message);
    }
  };

  // Сохранение запроса в историю (последние 5, без дублей)
  const saveToHistory = (searchQuery) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    setHistory((prev) => {
      const filtered = prev.filter((item) => item !== trimmed);
      return [trimmed, ...filtered].slice(0, HISTORY_LIMIT);
    });
  };

  // Обработчик кнопки «Найти» — начинает с 1-й страницы
  const handleSearch = () => {
    const trimmed = query.trim();
    if (!trimmed) return;

    setPage(1);
    setLastQuery(trimmed);
    saveToHistory(trimmed);
    
    // Меняем URL: /search?q=Matrix (п. 1 доп. заданий)
    setSearchParams({ q: trimmed }); 
    fetchMovies(trimmed, 1);
  };

  // Обработчик Enter в поле ввода
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Клик по записи истории
  const handleHistoryClick = (item) => {
    setQuery(item);
    setPage(1);
    setLastQuery(item);
    saveToHistory(item);
    fetchMovies(item, 1);
  };

  // Пагинация: вперёд/назад
  const handlePrevPage = () => {
    if (page <= 1) return;
    const newPage = page - 1;
    setPage(newPage);
    fetchMovies(lastQuery, newPage);
  };

  const handleNextPage = () => {
    const maxPage = Math.ceil(totalResults / 10); // OMDb отдаёт 10 на страницу
    if (page >= maxPage) return;
    const newPage = page + 1;
    setPage(newPage);
    fetchMovies(lastQuery, newPage);
  };

  // Фильтрация по году на клиенте
  const filteredMovies = movies.filter((movie) => {
    // Year может быть "2010", "2010–2015" и т.п. — берём первое число
    const match = String(movie.Year).match(/\d{4}/);
    if (!match) return true;
    const year = Number(match[0]);

    const from = yearFrom ? Number(yearFrom) : null;
    const to = yearTo ? Number(yearTo) : null;

    if (from !== null && year < from) return false;
    if (to !== null && year > to) return false;
    return true;
  });

  const maxPage = Math.ceil(totalResults / 10);

  return (
    <div>
      <h1>Поиск фильмов</h1>

      <div className="search-bar">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Введите название фильма"
        />
        <button onClick={handleSearch} disabled={status === 'loading'}>
          Найти
        </button>
      </div>

      {/* История поиска */}
      {history.length > 0 && (
        <div className="history">
          <span>Последние запросы: </span>
          {history.map((item) => (
            <button
              key={item}
              className="history-item"
              onClick={() => handleHistoryClick(item)}
              disabled={status === 'loading'}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      {/* Фильтр по году — показываем, когда есть результаты */}
      {status === 'success' && movies.length > 0 && (
        <div className="year-filter">
          <label>
            Год от:{' '}
            <input
              type="number"
              value={yearFrom}
              onChange={(e) => setYearFrom(e.target.value)}
              placeholder="1980"
              min="1888"
              max="2100"
            />
          </label>
          <label>
            Год до:{' '}
            <input
              type="number"
              value={yearTo}
              onChange={(e) => setYearTo(e.target.value)}
              placeholder="2025"
              min="1888"
              max="2100"
            />
          </label>
        </div>
      )}

      {status === 'idle' && (
        <p>Введите название фильма и нажмите «Найти».</p>
      )}

      {status === 'loading' && <p>Загрузка...</p>}

      {status === 'error' && (
        <div className="error">
          <p>Ошибка: {error}</p>
        </div>
      )}

      {status === 'success' && movies.length === 0 && (
        <p>Ничего не найдено по вашему запросу.</p>
      )}

      {status === 'success' && movies.length > 0 && (
        <>
          {filteredMovies.length === 0 ? (
            <p>По фильтру года ничего не найдено.</p>
          ) : (
            <div className="movie-list">
              {filteredMovies.map((movie) => (
                <MovieCard key={movie.imdbID} movie={movie} />
              ))}
            </div>
          )}

          {/* Пагинация */}
          {maxPage > 1 && (
            <div className="pagination">
              <button onClick={handlePrevPage} disabled={page <= 1 || status === 'loading'}>
                ← Предыдущая
              </button>
              <span>
                Страница {page} из {maxPage}
              </span>
              <button
                onClick={handleNextPage}
                disabled={page >= maxPage || status === 'loading'}
              >
                Следующая →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default SearchPage;