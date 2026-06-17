"use client";

import { Provider as ReduxProvider } from "react-redux";
import { store } from "../store/store";
import { Toaster } from "react-hot-toast";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ReduxProvider store={store}>
      {children}
      <Toaster position="top-right" reverseOrder={false} />
    </ReduxProvider>
  );
}