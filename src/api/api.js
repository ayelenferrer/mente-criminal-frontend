
import axios from 'axios'

const api = axios.create({
     baseURL: 'https://mente-criminal-api.vercel.app/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

export default api
