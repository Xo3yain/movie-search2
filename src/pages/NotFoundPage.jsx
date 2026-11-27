import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div style={{ textAlign: 'center', marginTop: '50px' }}>
      <h1>404</h1>
      <p>Страница не найдена</p>
      <Link to="/" style={{ color: '#2563eb' }}>Вернуться на главную</Link>
    </div>
  );
}

export default NotFoundPage;