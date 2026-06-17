import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "./store";


export interface User {
  id: any;
  firstname: string;
  lastname: string;
  email: string;
  roles: string[];
}

interface AuthState {
  user: User | null;
  token: string | null;
}


function loadInitialState(): AuthState {
  if (typeof window === "undefined") return { user: null, token: null };
  try {
    const token = localStorage.getItem("token");
    const raw   = localStorage.getItem("user");
    const user  = raw ? (JSON.parse(raw) as User) : null;
    return { token, user };
  } catch {
    return { user: null, token: null };
  }
}

// ─── Slice ────────────────────────────────────────────────────────────────────

const authSlice = createSlice({
  name: "auth",
  initialState: loadInitialState(),
  reducers: {
    setCredentials(
      state,
      action: PayloadAction<{ user: User; token: string }>
    ) {
      state.user  = action.payload.user;
      state.token = action.payload.token;
      // Persister dans localStorage
      localStorage.setItem("token", action.payload.token);
      localStorage.setItem("user", JSON.stringify(action.payload.user));
    },
    logout(state) {
      state.user  = null;
      state.token = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    },
  },
});

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectUser  = (state: RootState) => state.auth.user;
export const selectToken = (state: RootState) => state.auth.token;

export const selectIsAuthenticated = (state: RootState) =>
  !!state.auth.token && !!state.auth.user;

export const selectRoleLabel = (state: RootState) => {
  const roles = state.auth.user?.roles ?? [];
  if (roles.includes("ROLE_ADMIN"))       return "Administrateur";
  if (roles.includes("ROLE_RESPONSABLE")) return "Responsable";
  if (roles.includes("ROLE_EMPLOYE"))     return "Employé";
  return "Utilisateur";
};

export const selectInitials = (state: RootState) => {
  const u = state.auth.user;
  if (!u) return "?";
  return `${u.firstname?.[0] ?? ""}${u.lastname?.[0] ?? ""}`.toUpperCase();
};

export const selectFullName = (state: RootState) => {
  const u = state.auth.user;
  if (!u) return "";
  return `${u.firstname} ${u.lastname}`;
};

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;