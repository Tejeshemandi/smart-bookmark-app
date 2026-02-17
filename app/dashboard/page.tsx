"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Dashboard() {
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");

  useEffect(() => {
    fetchBookmarks();

    const channel = supabase
      .channel("realtime-bookmarks")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookmarks" },
        () => {
          fetchBookmarks();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchBookmarks = async () => {
    const { data } = await supabase
      .from("bookmarks")
      .select("*")
      .order("created_at", { ascending: false });

    setBookmarks(data || []);
  };

  const addBookmark = async () => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user || !title || !url) return;

    await supabase.from("bookmarks").insert([{ title, url, user_id: user.id }]);

    setTitle("");
    setUrl("");
  };

  const deleteBookmark = async (id: string) => {
    await supabase.from("bookmarks").delete().eq("id", id);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 p-8">
      {/* Top Header */}
      <div className="backdrop-blur-md bg-white/60 shadow-lg rounded-2xl p-6 flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold text-gray-800 tracking-tight">
          Smart Bookmark
        </h1>

        <button
          onClick={logout}
          className="bg-black text-white px-5 py-2 rounded-xl hover:bg-gray-800 transition"
        >
          Logout
        </button>
      </div>

      {/* Add Bookmark Section */}
      <div className="bg-white rounded-2xl shadow-lg p-8 mb-10">
        <h2 className="text-xl font-semibold mb-6 text-gray-700">
          Add New Bookmark
        </h2>

        <div className="grid md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Bookmark Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-black transition"
          />

          <input
            type="text"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="border p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-black transition"
          />

          <button
            onClick={addBookmark}
            className="bg-black text-white rounded-xl hover:scale-105 transition transform"
          >
            Add Bookmark
          </button>
        </div>
      </div>

      {/* Bookmarks Grid */}
      {bookmarks.length === 0 ? (
        <div className="text-center text-gray-500 mt-20">
          <h3 className="text-xl font-medium mb-2">No bookmarks yet</h3>
          <p>Add your first bookmark above</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {bookmarks.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl transition p-6 group"
            >
              <a
                href={b.url}
                target="_blank"
                className="text-lg font-semibold text-black group-hover:underline break-words"
              >
                {b.title}
              </a>

              <p className="text-gray-500 text-sm mt-3 break-words">{b.url}</p>

              <button
                onClick={() => deleteBookmark(b.id)}
                className="mt-5 text-red-500 hover:text-red-700 text-sm"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
