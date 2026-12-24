import axios from 'axios';

const api = axios.create({
  baseURL: 'https://artistas.pythonanywhere.com/api',
});

export default api;