import axios from 'axios'
import { useNavigate } from 'react-router-dom';
// 创建 Axios 实例
const api = axios.create({
  baseURL: 'http://localhost:8082/api',
})
// let navigate  = useNavigate();
// 请求拦截器，自动添加 Authorization 头
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
   // console.log('interceptors token ', token);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    else {
      //      navigate ('/login', { state: {}} );
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

export default api
