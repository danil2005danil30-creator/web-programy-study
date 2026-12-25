import { createApp } from 'vue';
import App from './App.vue';

let app;
export async function bootstrap() {}
export async function mount({ domElement }) {
  app = createApp(App);
  app.mount(domElement);
}
export async function unmount() {
  app?.unmount();
  app = undefined;
}
