

// Fonction pour les appels API sans token
export const apiFetch = async (endpoint, options = {}) => {
  const url = `http://localhost/api${endpoint}`;
  
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw { status: response.status, data };
  }

  return data;
};

// Fonction pour les appels API avec token (authentifié)
export const authFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem("token");
  
  const url = `http://localhost/api${endpoint}`;
  
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json();

  if (response.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/login";
  }

  if (!response.ok) {
    throw { status: response.status, data };
  }

  return data;
};