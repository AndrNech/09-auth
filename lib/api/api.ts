/** Створіть файл lib/api/api.ts для налаштування одного спільного екземпляра axios
з параметром withCredentials: true для підтримки роботи з cookies.
*/

import axios from "axios";

const baseURL = process.env.NEXT_PUBLIC_API_URL + '/api';

export const API = axios.create({
  baseURL,
  withCredentials: true,
});












