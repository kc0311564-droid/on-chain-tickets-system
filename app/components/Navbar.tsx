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

        <a href="/dashboard" className="hover:text-pink-400">
          Dashboard
        </a>

        <a href="/marketplace" className="hover:text-pink-400">
          Marketplace
        </a>

<div>

<Navbar />

<h1>On-Chain Ticketing Marketplace</h1>

</div>


      </div>

    </div>

  );
}