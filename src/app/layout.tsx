"use client";

import "@/styles/globals.css";

import { Geist } from "next/font/google";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "./lib/auth-client";

interface User {
  email: string;
  // Add other user properties if available in the session
}



const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [user, setUser] = useState<User | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchUser = async () => {
      console.log("Fetching user session...");
      try {
        const session = await authClient.getSession();
        console.log(session)
        setUser(session?.data?.user as User | null);
      } catch (error: unknown) {
        if (error instanceof Error) {
          console.error("Error fetching user session:", error.message);
        } else {
          console.error("Error fetching user session:", String(error));
        }
        setUser(null);
        console.error("Error fetching user session:", error);
      }
    };
    void fetchUser();
  }, []);

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      setUser(null);
      router.push("/signin");
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error("Error logging out:", error.message);
      } else {
        console.error("Error logging out:", String(error));
      }
    }
  };

  return (
    <html lang="en" className={`${geist.variable}`}>
      <body>
        <nav className="bg-gray-800 p-4 text-white">
          <div className="container mx-auto flex items-center justify-between">
            <div className="text-lg font-bold">Shop Manager</div>
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 focus:outline-none"
                >
                  <span>{user.email}</span>
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    ></path>
                  </svg>
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-md bg-white shadow-lg">
                    <button
                      onClick={handleLogout}
                      className="block w-full px-4 py-2 text-left text-gray-800 hover:bg-gray-100"
                    >
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
