let api_url = import.meta.env.VITE_API_URL;

export async function request(endpoint, options = {}) {

    const token = localStorage.getItem("token");

    let method = options.method || "GET";
    let body = options.body ? JSON.stringify(options.body) : undefined;
    let headers = { ...options.headers};

    if (body)  headers["Content-Type"] = "application/json";
    if (token) headers["Authorization"] = "Bearer "+token;
    
    let res = await fetch(api_url+endpoint, {method:method, body:body, headers:headers});
    let data;

    try {
        data = await res.json();
    } catch (error) {
        console.log(error);
    };

    if (res.status === 401) localStorage.removeItem("token");

    if (!res.ok) {
        const error = new Error(data?.response || "An error occurred");
        error.status = res.status;
        throw error;
    };

    return data?.response;
};