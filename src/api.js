import axios from "axios";

// =====================================
// API CONFIGURATION
// =====================================

const API = axios.create({

    baseURL:
        process.env.REACT_APP_API_URL ||
        "http://localhost:8080/api",

    timeout: 30000

});

// =====================================
// PUBLIC AUTH REQUESTS
// =====================================

const publicAuthPaths = [
    "/auth/login",
    "/auth/register",
    "/auth/forgot-password",
    "/auth/reset-password"
];

const isPublicAuthRequest = (url = "") => {

    return publicAuthPaths.some(path =>
        url.includes(path)
    );

};

// =====================================
// REQUEST INTERCEPTOR
// =====================================

API.interceptors.request.use(

    (config) => {

        const token = localStorage.getItem(
            "car_rental_token"
        );

        if (
            token &&
            !isPublicAuthRequest(config.url)
        ) {

            config.headers = config.headers || {};

            config.headers.Authorization =
                `Bearer ${token}`;

        }

        return config;

    },

    (error) => Promise.reject(error)

);

// =====================================
// RESPONSE INTERCEPTOR
// =====================================

API.interceptors.response.use(

    (response) => response,

    (error) => {

        const requestUrl =
            error.config?.url || "";

        const isPublicRequest =
            isPublicAuthRequest(requestUrl);

        if (
            error.response?.status === 401 &&
            !isPublicRequest
        ) {

            localStorage.removeItem(
                "car_rental_token"
            );

            localStorage.removeItem(
                "car_rental_user"
            );

        }

        return Promise.reject(error);

    }

);

// =====================================
// ERROR MESSAGE HELPER
// =====================================

export const errorMessage = (error) => {

    const data = error?.response?.data;

    if (data instanceof Blob) {
        return error.message ||
            "Something went wrong.";
    }

    if (
        typeof data === "string" &&
        data.trim()
    ) {
        return data;
    }

    return (
        data?.message ||
        data?.error ||
        error?.message ||
        "Something went wrong."
    );

};

export default API;