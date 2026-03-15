"use client";

import { useState, useEffect } from 'react';
import { PeraWalletConnect } from '@perawallet/connect';

const peraWallet = new PeraWalletConnect();

export default function Home() {
  const [account, setAccount] = useState<string | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    peraWallet.reconnectSession().then((accounts) => {
      if (accounts.length > 0) {
        setAccount(accounts[0]);
        setIsConnected(true);
        getBalance(accounts[0]);
      }
    });
  }, []);

  const connectWallet = async () => {
    const accounts = await peraWallet.connect();
    if (accounts.length > 0) {
      setAccount(accounts[0]);
      setIsConnected(true);
      getBalance(accounts[0]);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setBalance(0);
    setIsConnected(false);
  };

  const getBalance = async (addr: string) => {
    try {
      // Mock balance - replace with algosdk for real
      setBalance(10.5);
    } catch {
      setBalance(0);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 text-white p-20">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-6xl font-bold mb-8 bg-gradient-to-r from-pink-400 to-purple-500 bg-clip-text text-transparent">
          Welcome to ChainPass
        </h1>
        <p className="text-xl mb-12 opacity-90">
          Connect your Pera Wallet to tip creators and buy event tickets on Algorand.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
          {!isConnected ? (
            <button
              onClick={connectWallet}
              className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-pink-600 hover:to-purple-600 shadow-2xl"
            >
              Connect Pera Wallet
            </button>
          ) : (
            <div className="bg-gray-800 p-6 rounded-xl shadow-xl">
              <p className="text-lg mb-2">Connected: {account?.slice(0,6)}...{account?.slice(-4)}</p>
              <p className="text-2xl font-bold">{balance.toFixed(2)} ALGO</p>
              <button
                onClick={disconnectWallet}
                className="mt-4 bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600"
              >
                Disconnect
              </button>
            </div>
          )}
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-gray-900 p-8 rounded-2xl">
            <h3 className="text-2xl font-bold mb-4">🎫 Event Tickets</h3>
            <p>Buy tickets with micro-transactions on Algorand. Instant, cheap, secure.</p>
          </div>
          <div className="bg-gray-900 p-8 rounded-2xl">
            <h3 className="text-2xl font-bold mb-4">💰 Creator Tips</h3>
            <p>Tip your favorite creators directly to their Algorand wallet.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
