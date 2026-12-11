import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiCheck, FiShoppingBag } from 'react-icons/fi';
import { useApp } from '../context/AppContext.jsx';

export function ItemDetailsPage() {
  const { itemId } = useParams();
  const navigate = useNavigate();
  const { menu, restaurants, loading, addToCart, cart, cartRestaurantId } = useApp();
  const item = menu.find((entry) => String(entry.id) === itemId);

  if (loading) return <p className="mx-auto max-w-7xl px-5 py-20 text-center text-sm text-stone-500">Loading dish details…</p>;
  if (!item) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-20 text-center">
        <h1 className="font-serif text-3xl">Dish not found</h1>
        <Link className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-forest" to="/"><FiArrowLeft /> Browse the menu</Link>
      </div>
    );
  }

  const restaurant = restaurants.find((entry) => String(entry.id) === String(item.restaurant));
  const inCart = cart.find((entry) => entry.item.id === item.id);
  const belongsToAnotherRestaurant = cartRestaurantId && cartRestaurantId !== String(item.restaurant);

  function addAndViewBag() {
    if (addToCart(item)) navigate('/cart');
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-14">
      <Link className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 hover:text-forest" to={restaurant ? `/restaurants/${restaurant.id}` : '/'}><FiArrowLeft /> {restaurant?.name || 'Back to menu'}</Link>
      <div className="mt-7 grid overflow-hidden rounded-3xl border border-stone-200 bg-white md:grid-cols-2">
        <div className="relative grid min-h-[300px] place-items-center bg-gradient-to-br from-orange-100 via-amber-50 to-green-100 sm:min-h-[440px]">
          <span className="absolute h-64 w-64 rounded-full border border-white/70 sm:h-80 sm:w-80" />
          <span className="relative grid h-52 w-52 place-items-center rounded-full bg-white/70 text-8xl shadow-lg sm:h-64 sm:w-64 sm:text-9xl">🍲</span>
          <span className="absolute bottom-5 left-5 rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold text-forest"><FiCheck className="mr-1 inline" /> Made fresh to order</span>
        </div>
        <div className="flex flex-col justify-center p-6 sm:p-10">
          <p className="text-[11px] font-bold tracking-[0.18em] text-orange">{restaurant?.name || 'FOODFLEET FAVOURITE'}</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-stone-900 sm:text-5xl">{item.name}</h1>
          <p className="mt-5 text-base leading-7 text-stone-500">{item.description || 'Made fresh with ingredients we love.'}</p>
          <div className="mt-8 flex items-center justify-between border-y border-stone-100 py-5">
            <span className="text-sm text-stone-500">Price</span>
            <strong className="text-2xl text-forest">₹{Number(item.price).toFixed(2)}</strong>
          </div>
          <p className="mt-5 text-xs text-stone-500">{item.is_available ? 'Available now · Prepared with care in the restaurant kitchen.' : 'This dish is currently unavailable.'}</p>
          <button
            className="mt-7 flex w-full items-center justify-between rounded-xl bg-forest px-5 py-4 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!item.is_available || Boolean(belongsToAnotherRestaurant)}
            onClick={addAndViewBag}
            type="button"
          >
            <span className="flex items-center gap-2"><FiShoppingBag /> {belongsToAnotherRestaurant ? 'Clear your bag to switch' : inCart ? `Add another · ${inCart.quantity} in bag` : 'Add to your bag'}</span>
            <span className="text-orange">→</span>
          </button>
          {belongsToAnotherRestaurant && <p className="mt-3 text-xs text-stone-500">Your bag contains food from another restaurant. Clear it before switching.</p>}
        </div>
      </div>
    </section>
  );
}
