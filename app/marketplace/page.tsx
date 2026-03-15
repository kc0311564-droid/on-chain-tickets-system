"use client";

import { useState } from 'react';
import EventCard from "../components/EventCard";
import { PeraWalletConnect } from '@perawallet/connect';

const peraWallet = new PeraWalletConnect();

export default function Marketplace() {
  const [status, setStatus] = useState('');

  const handleBuy = async (eventName: string, price: number) => {
    if (!peraWallet.isConnected) {
      setStatus('Please connect wallet first');
      return;
    }

    try {
      setStatus(`Buying ticket for ${eventName}...`);
      // Simulate PeraWallet transaction signing
      // In real: await peraWallet.signTransaction([{txn: algoTx}]);
      await new Promise(resolve => setTimeout(resolve, 1500));
      setStatus(`🎫 Ticket bought for ${eventName}! ${price} ALGO sent.`);
    } catch (error) {
      setStatus('Transaction failed. Try again.');
    }
  };

  const events = [
    { name: "Web3 Music Fest", date: "25 March 2026", price: 2 },
    { name: "Blockchain Meetup", date: "30 March 2026", price: 1 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black p-10">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-12 text-center bg-gradient-to-r from-pink-400 to-purple-500 bg-clip-text text-transparent">
          Event Marketplace
        </h1>
        {status && (
          <div className="mb-8 p-4 bg-green-500/20 border border-green-500 text-green-100 rounded-xl text-center">
            {status}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {events.map((event, i) => (
            <EventCard
              key={i}
              name={event.name}
              date={event.date}
              price={event.price}
              buy={() => handleBuy(event.name, event.price)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
