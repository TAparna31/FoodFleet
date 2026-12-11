import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { MenuItemCard } from '../components/MenuItemCard.jsx';
import { useApp } from '../context/AppContext.jsx';

export function RestaurantPage() {
  const { restaurantId } = useParams();
  const { restaurants, menu, loading } = useApp();
  const restaurant = restaurants.find((entry) => String(entry.id) === restaurantId);
  const items = menu.filter((item) => (
    String(item.restaurant) === restaurantId && item.is_available
  ));

  if (loading) return <p className="mx-auto max-w-7xl px-5 py-20 text-center text-sm text-stone-500">Loading restaurant…</p>;
  if (!restaurant) {
    return (
      <div className="mx-auto max-w-7xl px-5 py-20 text-center">
        <h1 className="font-serif text-3xl">Restaurant not found</h1>
        <Link className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-forest" to="/"><FiArrowLeft /> Back to restaurants</Link>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <Link className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 hover:text-forest" to="/"><FiArrowLeft /> All restaurants</Link>
      <div className="mt-7 rounded-3xl bg-forest px-6 py-10 text-white sm:px-10 sm:py-14">
        <p className="text-xs font-bold tracking-[0.2em] text-orange">YOUR NEIGHBOURHOOD KITCHEN</p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl">{restaurant.name}</h1>
        <p className="mt-3 text-sm text-white/70">{restaurant.address || 'Made fresh for you'}</p>
        <span className={`mt-5 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${restaurant.is_open ? 'bg-white/15' : 'bg-red-900/50'}`}>
          <span className={`h-2 w-2 rounded-full ${restaurant.is_open ? 'bg-green-300' : 'bg-red-300'}`} />
          {restaurant.is_open ? 'Open now' : 'Currently closed'}
        </span>
      </div>
      <div className="mt-10 flex items-end justify-between">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-orange">MADE TO ORDER</p>
          <h2 className="mt-2 font-serif text-3xl text-stone-900">The menu <span className="align-top font-sans text-sm text-stone-400">{items.length}</span></h2>
        </div>
      </div>
      {items.length ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => <MenuItemCard item={item} index={index} key={item.id} />)}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-stone-300 py-14 text-center text-sm text-stone-500">Nothing on the menu just yet.</div>
      )}
    </section>
  );
}
