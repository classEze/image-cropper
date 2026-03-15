import getAxiosErrorInfo from '@/data/errors';
import axios, { type AxiosInstance, type AxiosResponse, type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { ConfigValue } from "@/types/utility.types"
const CONFIG = (window.RUNTIME_CONFIG as Record<string, ConfigValue >) || import.meta.env


// Types for token responses
interface TokenResponse {
  access_token: string;
}


// Extend AxiosRequestConfig to include retry flag
interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Create axios instance
const api: AxiosInstance = axios.create({
  timeout: 100000,
});


// Request interceptor - adds access token to headers
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    config.headers.Authorization = "Bearer " + localStorage.getItem('ctxxe');
    return config;
  },
  (error: AxiosError): Promise<AxiosError> => {
    return Promise.reject(error);
  }
);

// Response interceptor - handles token refresh on 401
api.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => {
    return response;
  },
  async (error: AxiosError): Promise<AxiosResponse | AxiosError> => {
    const originalRequest = error.config as CustomAxiosRequestConfig;

    // Check if error is 401 and we haven't already tried to refresh
    if (error.response?.status === 401 && !originalRequest._retry && !(originalRequest.url as string).endsWith('/auth/login')) {
      originalRequest._retry = true;

      try {
        // Call refresh token endpoint
        const refreshResponse = await axios.post<TokenResponse>( CONFIG["BFF_SERVICE_BASEURL"] + '/auth/refresh');


        // Store new tokens
        localStorage.setItem('ctxxe', refreshResponse.data.access_token);

        // Update the original request with new token
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = "Bearer "  + refreshResponse.data.access_token;
        }

        // Retry the original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed - redirect to login or handle as needed
        console.error('Token refresh failed:', refreshError);

        
        // GET REMEMBER EMAIL VALUE
        const authState = JSON.parse(localStorage.getItem("authState") as string)
        const remember = authState.remember
        const theme = localStorage.getItem('theme') || authState.theme

        
        // Clear tokens
        localStorage.clear();
        if(remember){
             localStorage.setItem("SESS_REM_INF", remember)
          }

        if(theme){
             localStorage.setItem("theme", theme)
          }

        // TODO: Redirect to login page or dispatch logout action
        window.location.href = '/';
        
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

type ApiSuccess<T> = {
  status: number;
  customStatus: string;
  isSuccess: true;
  message: string;
  data: T;
};

export type ApiError<E> = {
  status: number;
  customStatus: string;
  isSuccess: false;
  message: string;
  data: E | null;
};

export type TResponseObj<T, E> = ApiSuccess<T> | ApiError<E>;


export async function makeApiRequest<T,E>(
 requestPath: string,
 serviceBaseUrl: string,
  requestMethod: string,
  requestBody?: unknown,
  additionalHeaders?: Record<string,string >,
  additionalConfig?: Record<string,string >
): Promise<TResponseObj<T, E>> {
    
    try {
        const response = await api({
            url: (CONFIG[serviceBaseUrl + "_BASEURL"] || CONFIG["BFF_SERVICE_BASEURL"]) + requestPath,
            method: requestMethod.toUpperCase(),
            params: requestMethod.toUpperCase() === "GET" ? requestBody : undefined,
            data: requestBody,
            headers: additionalHeaders,
            ...additionalConfig
        });

        return {
            status: response.status,
            customStatus: "SUCCESS",
            isSuccess: true,
            message: "Request successful",
            data: response.data,
        };

    } catch (error: AxiosError | unknown) {
        if (axios.isAxiosError(error)) {
            // Case 1: Server responded with an error status (4xx, 5xx)
            if (error.response) {
                const status = error.response.status;
                return {
                    status,
                    customStatus: status >= 400 && status < 500 ? "400-499" : "500+",
                    isSuccess: false,
                    message: error.message || "Something went wrong with your request",
                    data: error.response.data || null,
                };
            }
            
            // Case 2: Request was made but no response received (Network issues)
            else if (error.request) {
                const errorInfo = getAxiosErrorInfo(error.code);
                        return {
                        status: 0,
                        customStatus: errorInfo?.status,
                        isSuccess: false,
                        message: errorInfo?.message,
                        data: null,
                    };
                }
            
            // Case 3: Error in request setup
                return {
                    status: 0,
                    customStatus: "REQUEST_ERROR",
                    isSuccess: false,
                    message: "Error setting up the request",
                    data: null,
                };
            }
        
        // Case 4: Non-axios error (shouldn't happen, but just in case)
        else {
            return {
                status: 0,
                customStatus: "UNKNOWN_ERROR",
                isSuccess: false,
                message: "An unexpected error occurred",
                data: null,
            };
        }
    }
}

// Usage example with retry logic for network errors
export async function makeApiRequestWithRetry<T,E>(
    requestPath: string,
    serviceBaseUrl: string,
    requestMethod: string,
    requestBody?: unknown,
    additionalHeaders?: Record<string, string>,
    maxRetries: number = 3
): Promise<TResponseObj<T, E>>  {
    
    let lastError: ApiError<E>;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        const result = await makeApiRequest<T,E>(requestPath, serviceBaseUrl, requestMethod, requestBody, additionalHeaders);
        
        if (result.isSuccess) {
            return result;
        }
        
        // Retry on network errors, timeouts, and 5xx server errors
        const shouldRetry = result.customStatus === "TIMEOUT" || 
                           result.customStatus === "NETWORK_ERROR" || 
                           result.customStatus === "NO_RESPONSE" ||
                           result.customStatus === "CONNECTION_REFUSED" ||
                           (result.status >= 500);
        
        if (!shouldRetry || attempt === maxRetries) {
            return result;
        }
        
        lastError = result;
        
        // Exponential backoff: wait 1s, 2s, 4s between retries
        const delay = Math.pow(2, attempt - 1) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
    }
    
    return lastError!;
}

