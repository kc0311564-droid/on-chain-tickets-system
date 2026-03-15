type Props = {
  name: string;
  date: string;
  price: number;
  buy: () => void;
};

import React from 'react';

const EventCard: React.FC<Props> = ({ name, date, price, buy }) => {
  return (
    <div className="bg-white text-black p-6 rounded-xl shadow-lg">
      <h2 className="text-xl font-bold mb-2">{name}</h2>
      <p className="text-gray-600 mb-1">{date}</p>
      <p className="text-2xl font-bold text-green-500 mb-4">{price} ALGO</p>
      <button
        onClick={buy}
        className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 shadow-lg transition-all"
      >
        Buy Ticket
      </button>
    </div>
  );
};

export default EventCard;
