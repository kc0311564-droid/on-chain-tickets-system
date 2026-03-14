type Props = {
  name: string;
  date: string;
  price: number;
  buy: () => void;
};

export default function EventCard({ name, date, price, buy }: Props) {

  return (

    <div className="bg-white text-black p-6 rounded-xl shadow-lg">

      <h2 className="text-xl font-bold">
        {name}
      </h2>

      <p>{date}</p>

      <p className="mt-2">
        {price} ALGO
      </p>

      <button
        onClick={buy}
        className="mt-4 bg-green-500 text-white px-4 py-2 rounded-lg"
      >
        Buy Ticket
      </button>

    </div>

  );
}