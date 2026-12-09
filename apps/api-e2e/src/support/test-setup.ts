import axios from 'axios';

const host = process.env.HOST ?? 'localhost';
const port = process.env.API_PORT ?? '3000';
axios.defaults.baseURL = `http://${host}:${port}`;
