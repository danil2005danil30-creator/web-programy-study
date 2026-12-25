<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { request } from '../shared/api.js';
import '../shared/styles.css';

const todos = ref([]);
const query = ref('');
const filter = ref('all');
const loading = ref(false);
const error = ref('');
const status = ref('');
const pending = ref(new Set());
let controller;

const completed = computed(() => todos.value.filter(todo => todo.completed).length);
const filtered = computed(() => todos.value.filter(todo =>
  todo.title.toLowerCase().includes(query.value.trim().toLowerCase()) &&
  (filter.value === 'all' || todo.completed === (filter.value === 'completed'))
));

async function load() {
  controller?.abort();
  const current = new AbortController();
  controller = current;
  loading.value = true;
  error.value = '';
  status.value = '';
  try {
    todos.value = await request('/todos?userId=1', { signal: current.signal });
  } catch (err) {
    if (!current.signal.aborted) error.value = err.message;
  } finally {
    if (!current.signal.aborted) loading.value = false;
  }
}

async function toggle(todo) {
  if (pending.value.has(todo.id)) return;
  pending.value.add(todo.id);
  error.value = '';
  status.value = '';
  try {
    const updated = await request('/todos/' + todo.id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !todo.completed })
    });
    todo.completed = updated.completed;
    status.value = 'Статус изменён в текущем сеансе.';
  } catch (err) {
    error.value = err.message;
  } finally {
    pending.value.delete(todo.id);
  }
}

onMounted(load);
onUnmounted(() => controller?.abort());
</script>

<template>
  <section class="wrap">
    <header class="heading">
      <p class="eyebrow">Лабораторная №4 · Vue</p>
      <h1>Список задач</h1>
      <p class="subtitle">Получение задач пользователя через JSONPlaceholder и изменение их статуса.</p>
    </header>
    <section class="panel">
      <h2>Прогресс</h2>
      <p style="margin-top:8px">{{ completed }} из {{ todos.length }} выполнено</p>
      <progress :value="completed" :max="todos.length || 1" style="width:100%;accent-color:var(--accent);height:16px" aria-label="Прогресс выполнения"></progress>
    </section>
    <div class="toolbar section">
      <input v-model="query" type="search" aria-label="Поиск задач" placeholder="Найти задачу">
      <select v-model="filter" aria-label="Статус">
        <option value="all">Все задачи</option>
        <option value="active">Активные</option>
        <option value="completed">Выполненные</option>
      </select>
      <button class="secondary" @click="load" :disabled="loading || pending.size > 0">Обновить</button>
    </div>
    <p v-if="loading" role="status" class="notice">Загрузка задач...</p>
    <p v-if="error" role="alert" class="notice error">Ошибка: {{ error }}</p>
    <p v-if="status" role="status" class="notice">{{ status }}</p>
    <div class="list">
      <label v-for="todo in filtered" :key="todo.id" class="panel todo">
        <input type="checkbox" :checked="todo.completed" :disabled="pending.has(todo.id) || loading" @change="$event.target.checked = todo.completed; toggle(todo)">
        <span :class="{completed: todo.completed}">{{ todo.title }}</span>
      </label>
    </div>
    <p v-if="!loading && !error && !filtered.length" class="notice">Задачи не найдены.</p>
  </section>
</template>
