import { registerApplication, start, navigateToUrl } from 'single-spa';
import '../shared/styles.css';
import './shell.css';

const shell = document.querySelector('#shell');
const domElement = document.querySelector('#microfrontend');
shell.innerHTML = `
  <header class="shell-header">
    <div class="shell-inner">
      <a class="brand" href="/">Web Labs <span>Single-SPA</span></a>
      <nav aria-label="Микрофронтенды">
        <a href="/react">React · Пользователи</a>
        <a href="/vue">Vue · Задачи</a>
      </nav>
    </div>
  </header>
  <section class="wrap" id="welcome">
    <p class="eyebrow">Лабораторная №5 · Оркестратор</p>
    <h1>Микрофронтенды</h1>
    <p class="subtitle">Выберите приложение. Single-SPA активирует нужный микрофронтенд в соответствии с маршрутом.</p>
    <div class="grid section">
      <article class="panel item"><h2>React</h2><p class="muted">Каталог пользователей и их публикации.</p><a class="button" href="/react">Открыть React</a></article>
      <article class="panel item"><h2>Vue</h2><p class="muted">Задачи, фильтры и прогресс выполнения.</p><a class="button" href="/vue">Открыть Vue</a></article>
    </div>
  </section>`;

for (const link of shell.querySelectorAll('a')) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    navigateToUrl(link.href);
  });
}
function active(path) {
  return location => location.pathname === path || location.pathname.startsWith(path + '/');
}
registerApplication({
  name: '@labs/react',
  app: () => import('../../lab3/src/microfrontend.jsx'),
  activeWhen: active('/react'),
  customProps: { domElement },
});
registerApplication({
  name: '@labs/vue',
  app: () => import('../../lab4/src/microfrontend.js'),
  activeWhen: active('/vue'),
  customProps: { domElement },
});
function updateNavigation() {
  const path = location.pathname;
  document.querySelector('#welcome').hidden = active('/react')(location) || active('/vue')(location);
  for (const link of shell.querySelectorAll('nav a')) {
    if (active(link.pathname)(location)) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('single-spa:routing-event', updateNavigation);
updateNavigation();
start({ urlRerouteOnly: true });
