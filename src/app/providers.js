"use client";

import { SessionProvider } from "next-auth/react";

export default function Providers({ children }) {
  const scopes = [
    'https://www.googleapis.com/auth/gmail.readonly',
    'openid',
    'profile',
    'email',
  ];

  return <SessionProvider>{children}</SessionProvider>;
}
