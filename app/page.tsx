"use client";

import { useEffect, useMemo, useState } from "react";
import { PeraWalletConnect } from "@perawallet/connect";
import algosdk from "algosdk";
import Confetti from "react-confetti";
import QRCode from "react-qr-code";
import Navbar from "./components/Navbar";
type EventItem = {
  id: number;
  name: string;
  date: string;
  price: number;
  organizer: string;
};

type Ticket = {
  id: number;
  event: string;
};

type TxHistoryItem = {
  event: string;
  price: number;
  txId: string;
};

const generateTicketId = () => Math.floor(Math.random() * 100000);

const defaultEvents: EventItem[] = [
  {
    id: 1,
    name: "Web3 Music Fest",
    date: "25 March 2026",
    price: 2,
    organizer: "LKMCHEFII6Q6KTGK3MUYSF4ZDZPK535ZDS2KU23JD2A2E75HSSCH6IQLRQ"
  },
  {
    id: 2,
    name: "Blockchain Meetup",
    date: "30 March 2026",
    price: 1,
    organizer: "LKMCHEFII6Q6KTGK3MUYSF4ZDZPK535ZDS2KU23JD2A2E75HSSCH6IQLRQ"
  }
];

export default function Home() {

  const [accountAddress, setAccountAddress] = useState<string>("");
  const [showConfetti, setShowConfetti] = useState(false);
  const [network, setNetwork] = useState<"testnet" | "mainnet">("testnet");
  const [isConnecting, setIsConnecting] = useState(false);
  const [isBuying, setIsBuying] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [txStatus, setTxStatus] = useState<
    "idle" | "wallet" | "broadcast" | "confirm" | "confirmed" | "failed"
  >("idle");

  const [confirmingEvent, setConfirmingEvent] = useState<EventItem | null>(null);
  const [lastFailedEvent, setLastFailedEvent] = useState<EventItem | null>(null);
  const [events, setEvents] = useState<EventItem[]>(defaultEvents);
  const [newEventName, setNewEventName] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [newEventPrice, setNewEventPrice] = useState<string>("");
  const [newEventOrganizer, setNewEventOrganizer] = useState("");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [txHistory, setTxHistory] = useState<TxHistoryItem[]>([]);

  const peraWallet = useMemo(() => new PeraWalletConnect(), []);

  const explorerBase = network === "mainnet"
    ? "https://algoexplorer.io"
    : "https://testnet.algoexplorer.io";

  const getExplorerAddressUrl = (address: string) =>
    `${explorerBase}/address/${address}`;

  const getExplorerTxUrl = (txId: string) =>
    `${explorerBase}/tx/${txId}`;

  const copyToClipboard = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setStatusMessage(`${label} copied to clipboard.`);
    } catch {
      setStatusMessage("Unable to copy to clipboard.");
    }
  };

  const shortened = (value: string, length = 10) =>
    value.length <= length ? value : `${value.slice(0, 6)}...${value.slice(-4)}`;

  const totalSpent = txHistory.reduce((sum, tx) => sum + tx.price, 0);

  useEffect(() => {
    if (!statusMessage) return;

    const timer = setTimeout(() => setStatusMessage(null), 4500);
    return () => clearTimeout(timer);
  }, [statusMessage]);

  const getAlgodUrl = () =>
    network === "mainnet"
      ? "https://mainnet-api.algonode.cloud"
      : "https://testnet-api.algonode.cloud";

  const waitForConfirmation = async (txId: string, timeout = 10) => {
    const algodClient = new algosdk.Algodv2("", getAlgodUrl(), "");
    let status = await algodClient.status().do();
    const startRound = Number(status.lastRound ?? 0);
    const endRound = startRound + timeout;
    let currentRound = startRound;

    while (currentRound < endRound) {
      const pendingInfo = await algodClient.pendingTransactionInformation(txId).do();
      if (pendingInfo.confirmedRound && pendingInfo.confirmedRound > 0) {
        return pendingInfo;
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
      status = await algodClient.status().do();
      currentRound = Number(status.lastRound ?? currentRound);
    }

    throw new Error("Transaction not confirmed within timeout.");
  };

  const connectWallet = async () => {
    setIsConnecting(true);
    setStatusMessage(null);

    try {
      const newAccounts = await peraWallet.connect();
      setAccountAddress(newAccounts[0]);
      setStatusMessage("Wallet connected successfully.");
    } catch (err) {
      console.error(err);
      setStatusMessage("Failed to connect wallet. Please try again.");
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = async () => {
    await peraWallet.disconnect();
    setAccountAddress("");
  };

  const addEvent = () => {
    if (!newEventName || !newEventDate || !newEventPrice || !newEventOrganizer) {
      setStatusMessage("Please fill in all event fields.");
      return;
    }

    const price = parseFloat(newEventPrice);
    if (Number.isNaN(price) || price <= 0) {
      setStatusMessage("Event price must be a valid number.");
      return;
    }

    const newEvent: EventItem = {
      id: generateTicketId(),
      name: newEventName.trim(),
      date: newEventDate.trim(),
      price,
      organizer: newEventOrganizer.trim(),
    };

    setEvents((prev) => [newEvent, ...prev]);
    setNewEventName("");
    setNewEventDate("");
    setNewEventPrice("");
    setNewEventOrganizer("");
    setStatusMessage("Event added successfully.");
  };

  const removeEvent = (id: number) => {
    setEvents((prev) => prev.filter((event) => event.id !== id));
    setStatusMessage("Event removed.");
  };

  const buyTicket = async (event: EventItem) => {
    setIsBuying(true);
    setTxStatus("wallet");
    setStatusMessage("Waiting for wallet signature...");

    try {

      const algodClient = new algosdk.Algodv2(
        "",
        getAlgodUrl(),
        ""
      );

      const params = await algodClient.getTransactionParams().do();

      const txn = algosdk.makePaymentTxnWithSuggestedParamsFromObject({
        sender: accountAddress,
        receiver: event.organizer,
        amount: algosdk.algosToMicroalgos(event.price),
        suggestedParams: params,
      });

      const txns = [{ txn, signers: [accountAddress] }];

      const signedTxn = await peraWallet.signTransaction([txns]);
      setTxStatus("broadcast");
      setStatusMessage("Broadcasting transaction to the network...");

      const response = await algodClient.sendRawTransaction(signedTxn).do();

      const ticketId = generateTicketId();

      setTickets(prev => [
        ...prev,
        { id: ticketId, event: event.name }
      ]);

      setTxHistory(prev => [
        {
          event: event.name,
          price: event.price,
          txId: response.txid
        },
        ...prev
      ]);

      setTxStatus("confirm");
      setStatusMessage("Waiting for confirmation...");

      const confirmed = await waitForConfirmation(response.txid, 12);

      setTxStatus("confirmed");
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000);
      setLastFailedEvent(null);
      setStatusMessage(
        `Ticket purchased! Confirmed in round ${confirmed.confirmedRound}.`
      );

    } catch (err: unknown) {

      console.error("Transaction Error:", err);
      setLastFailedEvent(event);
      setTxStatus("failed");

      if (err instanceof Error && err.message.includes("rejected")) {
        setStatusMessage("Transaction was rejected in the wallet.");
      } else {
        setStatusMessage("Transaction failed. Please try again.");
      }

    } finally {
      setIsBuying(false);
    }
  };

  return (

    <div className="min-h-screen bg-gradient-to-r from-pink-400 via-purple-500 to-blue-400 p-6 text-white">

      <Navbar />

      {confirmingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 text-black shadow-lg">
            <h2 className="text-xl font-semibold">Confirm Purchase</h2>
            <p className="mt-3 text-sm text-gray-700">
              Please confirm that you want to purchase a ticket for
              <strong> {confirmingEvent.name}</strong> for {confirmingEvent.price} ALGO.
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setConfirmingEvent(null)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setConfirmingEvent(null);
                  buyTicket(confirmingEvent);
                }}
                className="rounded-lg bg-green-500 px-4 py-2 text-sm text-white hover:bg-green-600"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfetti && <Confetti />}

      <h1 className="text-3xl font-bold text-center mb-10">
        On-Chain Ticketing Marketplace
      </h1>

      {!accountAddress ? (

        <div className="flex justify-center">
          <button
            onClick={connectWallet}
            className="bg-black px-6 py-3 rounded-xl disabled:opacity-60"
            disabled={isConnecting}
          >
            {isConnecting ? "Connecting…" : "Connect Wallet"}
          </button>
        </div>

      ) : (

        <div className="text-center mb-8">

          <p className="mb-2">
            Wallet: {shortened(accountAddress)}
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => copyToClipboard(accountAddress, "Wallet address")}
              className="bg-blue-500 px-4 py-2 rounded-lg text-white hover:bg-blue-600"
            >
              Copy Address
            </button>

            <a
              href={getExplorerAddressUrl(accountAddress)}
              target="_blank"
              rel="noreferrer"
              className="bg-slate-700 px-4 py-2 rounded-lg text-white hover:bg-slate-800"
            >
              View on Explorer
            </a>

            <button
              onClick={disconnectWallet}
              className="bg-red-500 px-4 py-2 rounded-lg"
            >
              Disconnect
            </button>
          </div>

        </div>

      )}

      {statusMessage && (
        <div className="mx-auto mb-6 max-w-xl rounded-lg border border-white/30 bg-white/10 px-6 py-4 text-center text-sm">
          <div className="flex items-center justify-center gap-3">
            {txStatus !== "idle" && txStatus !== "confirmed" && (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-white" />
            )}
            <span>{statusMessage}</span>
          </div>

          {lastFailedEvent && (
            <div className="mt-3 flex justify-center">
              <button
                onClick={() => {
                  setConfirmingEvent(lastFailedEvent);
                  setLastFailedEvent(null);
                }}
                className="rounded-lg bg-orange-500 px-4 py-2 text-white hover:bg-orange-600"
              >
                Retry Purchase
              </button>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 bg-white text-black p-6 rounded-xl">
        <h2 className="text-xl font-bold mb-4">Manage Events</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input
              value={newEventName}
              onChange={(e) => setNewEventName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              placeholder="Event name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Date</label>
            <input
              value={newEventDate}
              onChange={(e) => setNewEventDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              placeholder="25 March 2026"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Price (ALGO)</label>
            <input
              value={newEventPrice}
              onChange={(e) => setNewEventPrice(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              placeholder="1.5"
              inputMode="decimal"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Organizer Address</label>
            <input
              value={newEventOrganizer}
              onChange={(e) => setNewEventOrganizer(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              placeholder="ALGOS..."
            />
          </div>
        </div>

        <div className="mt-4">
          <button
            onClick={addEvent}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            Add Event
          </button>
        </div>
      </div>

      {accountAddress && (

        <div className="bg-white text-black p-6 rounded-xl mb-8">

          <h2 className="text-xl font-bold mb-4">
            User Dashboard
          </h2>

          <p><b>Wallet:</b> {accountAddress.substring(0,12)}...</p>
          <p><b>Total Tickets:</b> {tickets.length}</p>
          <p><b>Total Transactions:</b> {txHistory.length}</p>

        </div>

      )}

      <div className="grid md:grid-cols-2 gap-6">

        {events.map(event => (

          <div
            key={event.id}
            className="bg-white text-black p-6 rounded-xl"
          >

            <h2 className="text-xl font-bold">
              {event.name}
            </h2>

            <p>Date: {event.date}</p>

            <p className="mt-2">
              Price: {event.price} ALGO
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {accountAddress && (
                <button
                  onClick={() => setConfirmingEvent(event)}
                  className="rounded-lg bg-green-500 px-4 py-2 text-white disabled:opacity-60"
                  disabled={isBuying}
                >
                  {isBuying ? "Buying…" : "Buy Ticket"}
                </button>
              )}

              <button
                onClick={() => removeEvent(event.id)}
                className="rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600"
              >
                Remove
              </button>
            </div>

          </div>

        ))}

      </div>

      {tickets.length > 0 && (

        <div className="mt-12 bg-white text-black p-6 rounded-xl">

          <h2 className="text-xl font-bold mb-4">
            My Tickets
          </h2>

          {tickets.map(ticket => (

            <div key={ticket.id} className="border-b py-4">

              <p>
                🎟 Ticket #{ticket.id} — {ticket.event}
              </p>

              <div className="mt-2">
                <QRCode value={ticket.id.toString()} size={80} />
              </div>

            </div>

          ))}

        </div>

      )}

      {txHistory.length > 0 && (

        <div className="mt-10 bg-white text-black p-6 rounded-xl">

          <h2 className="text-xl font-bold mb-4">
            Purchase History
          </h2>

          {txHistory.map((tx, i) => (

            <div key={i} className="border-b py-2 flex justify-between">

              <span>{tx.event}</span>

              <span className="flex items-center gap-2">
                <span>{tx.price} ALGO</span>
                <span className="text-xs text-gray-600">
                  {shortened(tx.txId, 14)}
                </span>
                <a
                  href={getExplorerTxUrl(tx.txId)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  View
                </a>
              </span>

            </div>

          ))}

        </div>

      )}

      <div className="mt-10 bg-white text-black p-6 rounded-xl">

        <h2 className="text-xl font-bold mb-4">
          Settings
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Network</p>
            <select
              value={network}
              onChange={(e) => setNetwork(e.target.value as "testnet" | "mainnet")}
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            >
              <option value="testnet">Testnet</option>
              <option value="mainnet">Mainnet</option>
            </select>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-gray-600">Total Spent</p>
            <p className="text-lg font-semibold">{totalSpent} ALGO</p>
          </div>
        </div>

        <div className="mt-6">
          <button
            onClick={disconnectWallet}
            className="bg-red-500 px-4 py-2 rounded-lg text-white w-full"
          >
            Disconnect Wallet
          </button>
        </div>

      </div>

    </div>

 );
}