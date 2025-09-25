// Funciones comunes a todos los scripts
const STORAGE_KEY = 'sistema-tutorias-demo-v1';

function loadData() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { users: [], sessions: [] };
}
function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
