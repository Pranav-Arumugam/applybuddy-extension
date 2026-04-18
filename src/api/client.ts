import axios from "axios"

const applyBuddyApi = axios.create({
  baseURL: "https://applyflow-10e4.onrender.com/api/v1",
  withCredentials: true,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
})

applyBuddyApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn("Unauthorized access - Please login")
    }
    return Promise.reject(error)
  },
)

export default applyBuddyApi
