"use client";

import EventCard from "../components/EventCard";

export default function Marketplace() {

  return (

    <div className="p-10 grid grid-cols-3 gap-6">

      <EventCard
        name="Web3 Music Fest"
        date="25 March 2026"
        price={2}
        buy={() => alert("Buy Ticket")}
      />

      <EventCard
        name="Blockchain Meetup"
        date="30 March 2026"
        price={1}
        buy={() => alert("Buy Ticket")}
      />

    </div>

  );
}