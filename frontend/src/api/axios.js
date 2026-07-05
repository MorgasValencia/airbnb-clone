import axios from "axios";

const api = axios.create({
  baseURL: "https://airbnb-clone-isoo.onrender.com/api",
});

export default api;
