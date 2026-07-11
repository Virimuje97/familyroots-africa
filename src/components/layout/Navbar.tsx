"use client";

import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-[#114B3A] shadow-lg">
      <div className="max-w-7xl mx-auto h-20 px-6 flex items-center justify-between">

        {/* Logo */}

        <div>
          <h1 className="text-3xl font-bold text-[#C79A2B]">
            FamilyRoots
          </h1>

          <p className="text-xs tracking-[6px] uppercase text-white">
            AFRICA
          </p>
        </div>

        {/* Navigation */}

        <nav className="hidden lg:flex gap-8 text-white font-medium">

          <Link
            href="/"
            className="hover:text-[#C79A2B] transition"
          >
            Home
          </Link>

          <Link
            href="/family"
            className="hover:text-[#C79A2B] transition"
          >
            Family Tree
          </Link>

          <Link
            href="/stories"
            className="hover:text-[#C79A2B] transition"
          >
            Stories
          </Link>

          <Link
            href="/photos"
            className="hover:text-[#C79A2B] transition"
          >
            Photos
          </Link>

          <Link
            href="/culture"
            className="hover:text-[#C79A2B] transition"
          >
            Heritage
          </Link>

          <Link
            href="/messages"
            className="hover:text-[#C79A2B] transition"
          >
            Messages
          </Link>
        </nav>

        {/* Buttons */}

        <div className="flex gap-3">

          <button className="px-5 py-2 rounded-xl border border-[#C79A2B] text-[#C79A2B] hover:bg-[#C79A2B] hover:text-white transition">
            Login
          </button>

          <button className="px-5 py-2 rounded-xl bg-[#C79A2B] text-white hover:opacity-90 transition">
            Create Family
          </button>

        </div>

      </div>
    </header>
  );
}