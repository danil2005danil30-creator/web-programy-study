import '../shared/styles.css';
import { API } from '../shared/api.js';

document.querySelector('#app').innerHTML = `
  <main class="wrap">
    <header class="heading">
      <p class="eyebrow">Лабораторная №2 · HTML5 / CSS3 / Ajax</p>
      <h1>Публикации</h1>
      <p class="subtitle">Просмотр, поиск, создание и удаление записей через JSONPlaceholder.</p>
    </header>
    <section class="panel">
      <h2>Новая публикация</h2>
      <form class="form" id="post-form">
        <label>Заголовок <input name="title" required maxlength="120" placeholder="Название публикации"></label>
        <label>Текст <textarea name="body" required rows="3" placeholder="Текст публикации"></textarea></label>
        <button type="submit">Добавить</button>
      </form>
    </section>
    <section class="section">
      <div class="toolbar">
        <input id="search" type="search" placeholder="Поиск по заголовку" aria-label="Поиск публикаций">
        <button id="reload" class="secondary">Обновить</button>
      </div>
      <p id="status" class="notice" role="status">Загрузка...</p>
      <div id="posts" class="grid"></div>
    </section>
  </main>`;

let posts = [];
let nextLocalId = -1;
const list = document.querySelector('#posts');
const status = document.querySelector('#status');
const search = document.querySelector('#search');
const form = document.querySelector('#post-form');

function ajax(method, path, data) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, API + path, true);
    xhr.responseType = 'json';
    xhr.timeout = 15000;
    if (data) xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.onload = () => xhr.status >= 200 && xhr.status < 300
      ? resolve(xhr.response) : reject(new Error('HTTP ' + xhr.status));
    xhr.onerror = () => reject(new Error('Ошибка сети'));
    xhr.ontimeout = () => reject(new Error('Превышено время ожидания'));
    xhr.send(data ? JSON.stringify(data) : null);
  });
}

function message(text, isError = false) {
  status.textContent = text;
  status.classList.toggle('error', isError);
}
function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}
function render() {
  const query = search.value.trim().toLowerCase();
  const filtered = posts.filter(post => post.title.toLowerCase().includes(query));
  list.replaceChildren();
  for (const post of filtered) {
    const card = element('article', '', 'panel item');
    const remove = element('button', 'Удалить', 'danger');
    remove.addEventListener('click', async () => {
      remove.disabled = true;
      try {
        await ajax('DELETE', '/posts/' + (post.apiId ?? post.id));
        posts = posts.filter(item => item.id !== post.id);
        render();
        message('Публикация удалена из текущего списка.');
      } catch (error) {
        message('Не удалось удалить: ' + error.message, true);
        remove.disabled = false;
      }
    });
    card.append(element('span', post.id < 0 ? 'Новая запись' : 'Запись №' + post.id, 'chip'),
      element('h3', post.title), element('p', post.body, 'muted'), remove);
    list.append(card);
  }
  if (!filtered.length) list.append(element('p', 'Публикации не найдены.', 'muted'));
}
async function load() {
  const reload = document.querySelector('#reload');
  reload.disabled = true;
  form.querySelector('button').disabled = true;
  message('Загрузка...');
  try {
    posts = await ajax('GET', '/posts');
    render();
    message('Загружено записей: ' + posts.length);
  } catch (error) {
    message('Не удалось загрузить данные: ' + error.message, true);
  } finally {
    reload.disabled = false;
    form.querySelector('button').disabled = false;
  }
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.title = data.title.trim();
  data.body = data.body.trim();
  if (!data.title || !data.body) return message('Заполните оба поля.', true);
  const submit = form.querySelector('button');
  submit.disabled = true;
  document.querySelector('#reload').disabled = true;
  try {
    const post = await ajax('POST', '/posts', { ...data, userId: 1 });
    posts.unshift({ ...post, apiId: post.id, id: nextLocalId-- });
    form.reset();
    search.value = '';
    render();
    message('Публикация создана (JSONPlaceholder имитирует сохранение).');
  } catch (error) {
    message('Ошибка создания: ' + error.message, true);
  } finally {
    submit.disabled = false;
    document.querySelector('#reload').disabled = false;
  }
});
search.addEventListener('input', render);
document.querySelector('#reload').addEventListener('click', load);
load();
