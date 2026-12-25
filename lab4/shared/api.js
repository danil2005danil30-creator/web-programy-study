export const API = 'https://jsonplaceholder.typicode.com';

export async function request(path, options = {}) {
  const response = await fetch(API + path, options);
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json();
}
