"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function Home() {
  useEffect(() => {
    supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        window.location.href = "/dashboard";
      }
    });
  }, []);

  const login = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600">
      <div className="bg-white p-10 rounded-2xl shadow-2xl w-96 text-center">
        <h1 className="text-3xl font-bold mb-4 text-gray-800">
          Smart Bookmark
        </h1>
        <p className="text-gray-500 mb-8">
          Save and manage your favorite links securely.
        </p>

        <button
          onClick={login}
          className="w-full bg-black text-white py-3 rounded-lg hover:bg-gray-800 transition duration-300"
        >
          Sign in with Google
        </button>
      </div>
    </div>
  );
}
