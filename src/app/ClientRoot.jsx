"use client";
import LanguageProvider from "./components/LanguageProvider";
import Analytics from "./components/site/Analytics";
export default function ClientRoot({ children }) {
  return (
    <LanguageProvider>
      {children}
      <Analytics />
    </LanguageProvider>
  );
}
