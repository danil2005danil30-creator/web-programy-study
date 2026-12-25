import { useEffect, useState } from 'react';
import { request } from '../shared/api.js';
import '../shared/styles.css';

export default function App() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);
  const [error, setError] = useState('');
  const [postsError, setPostsError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    request('/users', { signal: controller.signal })
      .then(setUsers)
      .catch(error => { if (!controller.signal.aborted) setError(error.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    setPostsLoading(true);
    setPostsError('');
    setPosts([]);
    request('/posts?userId=' + selected.id, { signal: controller.signal })
      .then(setPosts)
      .catch(error => { if (!controller.signal.aborted) setPostsError(error.message); })
      .finally(() => { if (!controller.signal.aborted) setPostsLoading(false); });
    return () => controller.abort();
  }, [selected]);

  const filtered = users.filter(user =>
    [user.name, user.email, user.company.name].some(value =>
      value.toLowerCase().includes(query.trim().toLowerCase())));

  return (
    <section className="wrap">
      <header className="heading">
        <p className="eyebrow">Лабораторная №3 · React</p>
        <h1>Пользователи</h1>
        <p className="subtitle">Каталог пользователей JSONPlaceholder и их публикаций.</p>
      </header>
      <div className="toolbar">
        <input type="search" aria-label="Поиск пользователей" placeholder="Имя, почта или компания" value={query} onChange={event => setQuery(event.target.value)} />
        <button className="secondary" disabled={loading} onClick={() => setAttempt(value => value + 1)}>Обновить</button>
      </div>
      {loading && <p role="status" className="notice">Загрузка пользователей...</p>}
      {error && <p role="alert" className="notice error">Ошибка: {error}</p>}
      {!loading && !error && <p className="muted" style={{marginBottom: 16}}>Найдено: {filtered.length}</p>}
      <div className="grid">
        {filtered.map(user => (
          <article className="panel item" key={user.id}>
            <span className="chip">{user.address.city}</span>
            <h3>{user.name}</h3>
            <p className="muted">{user.email}</p>
            <p>{user.company.name}</p>
            <button type="button" onClick={() => setSelected(user)}>Публикации</button>
          </article>
        ))}
      </div>
      {!loading && !error && !filtered.length && <p className="notice">Пользователи не найдены.</p>}
      {selected && <section className="section panel" aria-label="Публикации пользователя">
        <div className="toolbar">
          <h2>Публикации: {selected.name}</h2>
          <button className="secondary" onClick={() => setSelected(null)}>Закрыть</button>
        </div>
        {postsLoading && <p role="status">Загрузка публикаций...</p>}
        {postsError && <p role="alert" className="notice error">Ошибка: {postsError}</p>}
        <div className="list">
          {posts.map(post => <article key={post.id} className="panel item"><h3>{post.title}</h3><p className="muted">{post.body}</p></article>)}
        </div>
        {!postsLoading && !postsError && !posts.length && <p>Публикаций нет.</p>}
      </section>}
    </section>
  );
}
