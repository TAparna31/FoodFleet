
import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';
import { apiRequest } from '../api.js';

const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
);

function CheckoutForm({ paymentId, token, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();

    if (!stripe || !elements) return;

    setLoading(true);
    setError('');

    try {
      const { error: stripeError, paymentIntent } =
        await stripe.confirmPayment({
          elements,
          confirmParams: {
            return_url: `${window.location.origin}/cart?payment_id=${paymentId}`,
          },
          redirect: 'if_required',
        });

      if (stripeError) {
        setError(stripeError.message);
        return;
      }

      if (paymentIntent?.status !== 'succeeded') {
        setError('Payment is not completed yet.');
        return;
      }

      const result = await apiRequest('/payments/verify/', {
        method: 'POST',
        token,
        body: JSON.stringify({ payment_id: paymentId }),
      });

      onSuccess(result);
    } catch (err) {
      setError(err.message || 'Payment verification failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-5">
      <PaymentElement />

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!stripe || loading}
        className="w-full rounded-lg bg-forest px-4 py-3.5 text-sm font-semibold text-white hover:bg-green-900 disabled:opacity-50"
      >
        {loading ? 'Processing payment...' : 'Pay securely'}
      </button>
    </form>
  );
}

export function StripeCheckout({
  clientSecret,
  paymentId,
  token,
  onSuccess,
}) {
  return (
    <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
      <h2 className="font-serif text-2xl text-stone-900">
        Secure payment
      </h2>

      <p className="mt-2 text-sm text-stone-500">
        Complete your payment securely using Stripe.
      </p>

      <Elements
        stripe={stripePromise}
        options={{
          clientSecret,
          appearance: { theme: 'stripe' },
        }}
      >
        <CheckoutForm
          paymentId={paymentId}
          token={token}
          onSuccess={onSuccess}
        />
      </Elements>
    </div>
  );
}
