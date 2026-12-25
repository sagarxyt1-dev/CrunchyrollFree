import "./globals.css";
import { useReducedMotion } from "@/components/useReducedMotion";
import { useState, useEffect } from "react";
import { Generate, Search, Info, Mail, Shield, LogOut, Users, Settings, Heart } from "lucide-react";

export const RootLayout = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen overflow-x-hidden antialiased">
        {children}
      </body>
    </html>
  );
};