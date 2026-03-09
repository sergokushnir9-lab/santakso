window.API = (() => {
  const BASE_URL = "/api";

  let authToken = localStorage.getItem("auth_token") || "";
  let currentUser = null;

  function setToken(token) {
    authToken = token || "";
    if (authToken) {
      localStorage.setItem("auth_token", authToken);
    } else {
      localStorage.removeItem("auth_token");
    }
  }

  function getToken() {
    return authToken;
  }

  function setCurrentUser(user) {
    currentUser = user || null;
  }

  function getCurrentUser() {
    return currentUser;
  }

  async function request(path, options = {}) {
    const headers = {
      ...(options.headers || {})
    };

    if (!(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }

    if (authToken) {
      headers["Authorization"] = `Bearer ${authToken}`;
    }

    const response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers
    });

    const contentType = response.headers.get("content-type") || "";
    let data;

    if (contentType.includes("application/json")) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      const message =
        typeof data === "object" && data?.detail
          ? data.detail
          : "Ошибка запроса к серверу";
      throw new Error(message);
    }

    return data;
  }

  async function authTelegram(initData) {
    const data = await request("/auth/telegram", {
      method: "POST",
      body: JSON.stringify({ init_data: initData })
    });

    if (data.access_token) {
      setToken(data.access_token);
    }

    if (data.user) {
      setCurrentUser(data.user);
    }

    return data;
  }

  async function getMe() {
    const data = await request("/users/me", { method: "GET" });
    setCurrentUser(data);
    return data;
  }

  async function updateMe(payload) {
    const data = await request("/users/me", {
      method: "PATCH",
      body: JSON.stringify(payload)
    });
    setCurrentUser(data);
    return data;
  }

  async function createOrder(payload) {
    return await request("/orders", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  }

  async function getMyOrders() {
    return await request("/orders/me", { method: "GET" });
  }

  async function getDriverOrders() {
    return await request("/orders/available", { method: "GET" });
  }

  async function takeOrder(orderId) {
    return await request(`/orders/${orderId}/take`, {
      method: "POST"
    });
  }

  async function completeOrder(orderId) {
    return await request(`/orders/${orderId}/complete`, {
      method: "POST"
    });
  }

  function clearSession() {
    authToken = "";
    currentUser = null;
    localStorage.removeItem("auth_token");
  }

  return {
    request,
    authTelegram,
    getMe,
    updateMe,
    createOrder,
    getMyOrders,
    getDriverOrders,
    takeOrder,
    completeOrder,
    setCurrentUser,
    getCurrentUser,
    setToken,
    getToken,
    clearSession
  };
})();
