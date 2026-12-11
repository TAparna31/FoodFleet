import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowDown, FiArrowRight, FiSearch } from 'react-icons/fi';
import { MenuItemCard } from '../components/MenuItemCard.jsx';
import { useApp } from '../context/AppContext.jsx';

const restaurantArt = ['🥗', '🍜', '🍕', '🍛'];

export function HomePage() {
  const { restaurants, menu, loading } = useApp();
  const [search, setSearch] = useState('');
  const matchingRestaurants = useMemo(() => restaurants.filter((restaurant) => (
    `${restaurant.name} ${restaurant.address || ''}`.toLowerCase().includes(search.toLowerCase())
  )), [restaurants, search]);
  const matchingMenu = useMemo(() => menu.filter((item) => (
    item.is_available && `${item.name} ${item.description || ''}`.toLowerCase().includes(search.toLowerCase())
  )), [menu, search]);

  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-8 overflow-hidden px-5 py-12 sm:px-8 md:min-h-[420px] md:grid-cols-2 md:py-16">
        <div className="relative z-10">
          <p className="text-xs font-bold tracking-[0.2em] text-orange">✳ &nbsp; GOOD FOOD, GOOD MOOD</p>
          <h1 className="mt-5 max-w-xl font-serif text-5xl leading-[1.05] tracking-tight text-stone-900 sm:text-6xl lg:text-7xl">
            Your next great meal <em className="text-orange">is here.</em>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-stone-500 sm:text-base">
            Find your new favourite, made fresh by the best kitchens in your neighbourhood.
          </p>
          <a className="mt-7 inline-flex items-center gap-5 rounded-lg border border-stone-300 px-4 py-3 text-sm font-semibold text-stone-800 transition hover:border-forest hover:bg-forest hover:text-white" href="#restaurants">
            Explore restaurants <FiArrowDown className="text-orange" />
          </a>
        </div>
        <div className="relative mx-auto grid aspect-square w-full max-w-md place-items-center">
          <div className="absolute inset-[8%] rounded-full bg-[#f2e5d1]" />
          <div className="relative grid h-[72%] w-[72%] grid-cols-2 place-items-center rounded-full border-[14px] border-[#f9f4ed] bg-[#fffefa] p-8 shadow-xl">
            {['🥑', '🍅', '🥬', '🍋'].map((food) => <span className="text-5xl sm:text-6xl" key={food}>{food}</span>)}
            <span className="absolute text-6xl">🍳</span>
          </div>
          <span className="absolute bottom-[12%] right-[4%] rotate-3 rounded-lg bg-white px-4 py-3 font-serif text-sm italic shadow-lg"><span className="text-orange">✦</span> made with love</span>
          <span className="absolute right-[10%] top-[6%] text-3xl text-forest">✦</span>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 md:py-16" id="restaurants">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold tracking-[0.18em] text-orange">CURATED FOR YOU</p>
              <h2 className="mt-2 font-serif text-3xl text-stone-900 sm:text-4xl">Find your flavour</h2>
            </div>
            <label className="flex h-11 w-full items-center gap-3 rounded-lg border border-stone-200 bg-paper px-3 text-stone-400 sm:max-w-sm">
              <FiSearch />
              <input aria-label="Search restaurants or dishes" className="w-full bg-transparent text-sm text-stone-800 outline-none placeholder:text-stone-400" onChange={(event) => setSearch(event.target.value)} placeholder="Search restaurants or dishes" type="search" value={search} />
            </label>
          </div>

          <div className="mt-7 flex gap-3 overflow-x-auto pb-2" aria-label="Restaurants">
            {matchingRestaurants.map((restaurant, index) => (
              <Link className="flex min-w-[230px] items-center gap-3 rounded-xl border border-stone-200 bg-paper p-3 transition hover:border-forest hover:shadow-sm" key={restaurant.id} to={`/restaurants/${restaurant.id}`}>
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-orange-100 text-3xl">{restaurantArt[index % restaurantArt.length]}</span>
                <span className="min-w-0 flex-1">
                  <strong className="block truncate text-sm text-stone-900">{restaurant.name}</strong>
                  <small className="mt-1 block truncate text-xs text-stone-500">{restaurant.address || 'Local favourite'}</small>
                </span>
                <FiArrowRight className="text-stone-400" />
              </Link>
            ))}
            {!loading && matchingRestaurants.length === 0 && <p className="py-4 text-sm text-stone-500">No restaurants match that search.</p>}
          </div>

          <div className="mt-12 flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold tracking-[0.18em] text-orange">FRESHLY MADE</p>
              <h2 className="mt-2 font-serif text-3xl text-stone-900">On the menu <span className="align-top font-sans text-sm text-stone-400">{matchingMenu.length}</span></h2>
            </div>
          </div>
          {loading ? (
            <p className="py-16 text-center text-sm text-stone-500">Loading your local favourites…</p>
          ) : matchingMenu.length ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {matchingMenu.slice(0, 6).map((item, index) => <MenuItemCard item={item} index={index} key={item.id} />)}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-stone-300 py-14 text-center text-sm text-stone-500">
              {menu.length ? 'No dishes match your search.' : 'Nothing on the menu just yet. Check back soon.'}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
