"use client";

import Link from "next/link";

export default function Navbar() {

  return (

    <div className="flex justify-between items-center p-6 bg-black text-white">

      <h1 className="text-2xl font-bold">
        ChainPass
      </h1>

      <div className="flex gap-6">

        <Link href="/" className="hover:text-pink-400">
          Home
        </Link>

        <Link href="/dashboard" className="hover:text-pink-400">
          Dashboard
        </Link>

        <Link href="/marketplace" className="hover:text-pink-400">
          Marketplace
        </Link>

      </div>

    </div>

  );
}
