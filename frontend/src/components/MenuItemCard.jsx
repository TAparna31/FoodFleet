import { Link } from 'react-router-dom';
import { FiArrowUpRight, FiPlus } from 'react-icons/fi';
import { useApp } from '../context/AppContext.jsx';

const dishArt = ['🥙', '🍲', '🥘', '🍝', '🥪', '🍰'];
const artColors = ['bg-orange-100', 'bg-green-100', 'bg-amber-100', 'bg-rose-100', 'bg-indigo-100', 'bg-pink-100'];

export function MenuItemCard({ item, index = 0 }) {
  const { addToCart, cart, cartRestaurantId } = useApp();
  const inCart = cart.find((entry) => entry.item.id === item.id);
  const belongsToAnotherRestaurant = cartRestaurantId
    && cartRestaurantId !== String(item.restaurant);

  return (
    <article className="overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:-translate-y-1 hover:shadow-lg">
      <Link aria-label={`View ${item.name} details`} className={`relative grid h-44 place-items-center overflow-hidden ${artColors[index % artColors.length]}`} to={`/items/${item.id}`}>
        <span className="absolute h-32 w-32 rounded-full border border-white/60" />
        <span className="relative grid h-28 w-28 place-items-center rounded-full bg-white/70 text-6xl shadow-sm">{dishArt[index % dishArt.length]}</span>
        <span className="absolute bottom-3 right-4 font-serif text-3xl text-white/80">{String(index + 1).padStart(2, '0')}</span>
        <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white text-stone-500"><FiArrowUpRight /></span>
      </Link>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <Link className="font-semibold text-stone-900 hover:text-forest" to={`/items/${item.id}`}>{item.name}</Link>
          <span className="shrink-0 font-semibold text-forest">₹{Number(item.price).toFixed(2)}</span>
        </div>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-stone-500">
          {item.description || 'Made fresh with ingredients we love.'}
        </p>
        <button
          className="mt-4 flex w-full items-center justify-between rounded-lg border border-stone-200 px-3 py-2.5 text-xs font-semibold text-forest transition hover:border-forest hover:bg-green-50 disabled:cursor-not-allowed disabled:text-stone-400"
          disabled={Boolean(belongsToAnotherRestaurant)}
          onClick={() => addToCart(item)}
          type="button"
        >
          {inCart ? `Added · ${inCart.quantity}` : belongsToAnotherRestaurant ? 'Clear bag to switch' : 'Add to bag'}
          {!belongsToAnotherRestaurant && <FiPlus />}
        </button>
      </div>
    </article>
  );
}
