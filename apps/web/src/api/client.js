import axios from 'axios';

const client = axios.create({ baseURL: 'https://api.sanoraplus.com/flowers/api' });

export default client;
