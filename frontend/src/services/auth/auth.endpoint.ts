const AUTH_BASE_URL = "/auth";
export const AUTH_ENDPOINTS = {
  LOGIN: {
    ROUTE: `${AUTH_BASE_URL}/login`,
    MUTATION_KEY: ["login"],
  },
  REGISTER: {
    ROUTE: `${AUTH_BASE_URL}/register`,
    MUTATION_KEY: ["register"],
  },
  FETCH_REFRESH_TOKEN: {
    ROUTE: `${AUTH_BASE_URL}/refresh`,
    MUTATION_KEY: ["refresh-token"],
  },
  LOGOUT: {
    ROUTE: `${AUTH_BASE_URL}/logout`,
    MUTATION_KEY: ["logout"],
  },
  UPDATE_PROFILE: {
    ROUTE: `${AUTH_BASE_URL}/me`,
    MUTATION_KEY: ["update-profile"],
  },
}; 
