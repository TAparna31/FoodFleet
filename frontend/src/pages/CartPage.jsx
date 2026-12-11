
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiMinus, FiPlus, FiTrash2 } from 'react-icons/fi';
import { apiRequest } from '../api.js';
import { useApp } from '../context/AppContext.jsx';
import { StripeCheckout } from './StripeCheckout.jsx';

export function CartPage() {
  const {
    cart, cartTotal, itemCount, cartRestaurant, changeQuantity, setCart,
    token, username, setAuthOpen, setBusy, busy, setError, setNotice,
  } = useApp();

  const [address, setAddress] = useState('');
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [createdOrderId, setCreatedOrderId] = useState(null);

  async function checkout() {
    if (!token) {
      setAuthOpen(true);
      return;
    }

    if (!address.trim() || !cart.length || !cartRestaurant) return;

    setBusy(true);
    setError('');

    try {
      let orderId = createdOrderId;

      // Step 1: Create the order
      if (!orderId) {
        const order = await apiRequest('/orders/place/', {
          method: 'POST',
          token,
          body: JSON.stringify({
            restaurant: cartRestaurant.id,
            delivery_address: address.trim(),
            items: cart.map(({ item, quantity }) => ({
              menu_item: item.id,
              quantity,
            })),
          }),
        });

        orderId = order.id;
        setCreatedOrderId(orderId);
      }

      // Step 2: Initiate Stripe payment
      const payment = await apiRequest('/payments/initiate/', {
        method: 'POST',
        token,
        body: JSON.stringify({
          order_id: orderId,
          payment_method: 'CARD',
        }),
      });

      setPaymentInfo(payment);
      setNotice(`Order #${orderId} created. Complete your payment below.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  // Step 3: Called after backend verifies successful payment
  function handlePaymentSuccess(result) {
    setCart([]);
    setAddress('');
    setPaymentInfo(null);
    setCreatedOrderId(null);

    setNotice(
      `Payment successful! Order #${result.order_id} is paid. Thank you, ${username}!`
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 hover:text-forest"
        to="/"
      >
        <FiArrowLeft /> Continue browsing
      </Link>

      <h1 className="mt-5 font-serif text-4xl text-stone-900">
        Your bag <span className="align-top font-sans text-base text-stone-400">{itemCount}</span>
      </h1>

      {!cart.length ? (
        <div className="mt-7 rounded-2xl border border-stone-200 bg-white px-5 py-16 text-center">
          <span className="text-5xl">🛍️</span>
          <h2 className="mt-4 font-serif text-2xl text-stone-900">
            Your bag is taking a breather
          </h2>
          <p className="mt-2 text-sm text-stone-500">
            Add a dish you love and it’ll show up here.
          </p>
          <Link
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-forest px-4 py-3 text-sm font-semibold text-white hover:bg-green-900"
            to="/"
          >
            Explore the menu →
          </Link>
        </div>
      ) : (
        <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-7">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div>
                <p className="text-[11px] font-bold tracking-[0.16em] text-orange">
                  FROM ONE KITCHEN
                </p>
                <h2 className="mt-1 font-semibold text-stone-900">
                  {cartRestaurant?.name}
                </h2>
              </div>

              {!paymentInfo && (
                <button
                  className="text-xs font-semibold text-red-600 hover:text-red-800"
                  onClick={() => setCart([])}
                  type="button"
                >
                  <FiTrash2 className="mr-1 inline" /> Clear bag
                </button>
              )}
            </div>

            <div className="divide-y divide-stone-100">
              {cart.map(({ item, quantity }) => (
                <div className="flex items-center justify-between gap-4 py-5" key={item.id}>
                  <div className="min-w-0">
                    <Link
                      className="font-semibold text-stone-900 hover:text-forest"
                      to={`/items/${item.id}`}
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-sm text-stone-500">
                      ₹{Number(item.price).toFixed(2)} each
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    {!paymentInfo && (
                      <>
                        <button
                          aria-label={`Remove one ${item.name}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-stone-200 hover:border-forest"
                          onClick={() => changeQuantity(item.id, -1)}
                          type="button"
                        >
                          <FiMinus />
                        </button>
                        <span className="min-w-4 text-center text-sm font-semibold">
                          {quantity}
                        </span>
                        <button
                          aria-label={`Add one ${item.name}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-stone-200 hover:border-forest"
                          onClick={() => changeQuantity(item.id, 1)}
                          type="button"
                        >
                          <FiPlus />
                        </button>
                      </>
                    )}

                    <strong className="w-20 text-right text-sm text-forest">
                      ₹{(Number(item.price) * quantity).toFixed(2)}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
            <h2 className="font-serif text-2xl text-stone-900">
              Delivery details
            </h2>

            <label className="mt-5 block text-xs font-semibold text-stone-600">
              Delivery address
              <textarea
                className="mt-2 w-full resize-y rounded-lg border border-stone-200 px-3 py-3 text-sm font-normal outline-none focus:border-forest disabled:bg-stone-100"
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Where should we bring it?"
                required
                rows="3"
                value={address}
                disabled={Boolean(paymentInfo)}
              />
            </label>

            <div className="mt-6 flex justify-between border-t border-stone-100 pt-4 text-sm">
              <span className="text-stone-500">Your total</span>
              <strong className="text-lg text-forest">
                ₹{cartTotal.toFixed(2)}
              </strong>
            </div>

            {paymentInfo ? (
              <StripeCheckout
                clientSecret={paymentInfo.client_secret}
                paymentId={paymentInfo.payment_id}
                token={token}
                onSuccess={handlePaymentSuccess}
              />
            ) : (
              <button
                className="mt-5 flex w-full items-center justify-between rounded-lg bg-forest px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-green-900 disabled:opacity-50"
                disabled={busy || (Boolean(token) && !address.trim())}
                onClick={checkout}
                type="button"
              >
                {busy ? 'Preparing payment...' : token ? 'Proceed to payment' : 'Sign in to checkout'}
                <span className="text-orange">→</span>
              </button>
            )}

            <p className="mt-3 text-center font-serif text-xs italic text-stone-400">
              A little joy, delivered to your door.
            </p>
          </aside>
        </div>
      )}
    </section>
  );
}
