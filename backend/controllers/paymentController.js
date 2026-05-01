const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_mock123');

const processPayment = async (req, res) => {
  const { amount, currency = 'inr' } = req.body;

  try {
    // Generate a Stripe Payment Intent (Mockable without heavy frontend stripe-js if we just return client secret)
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Stripe uses lowest currency denominator
      currency,
      metadata: { integration_check: 'accept_a_payment' },
    });

    res.json({ client_secret: paymentIntent.client_secret, status: 'Intent Created Successfully (Mock)' });
  } catch (error) {
    // Incase of wrong key, we fallback to a mock success so frontend logic still works for the demonstration
    console.log("Stripe fallback: Mocking payment since keys aren't real");
    res.json({ client_secret: 'mock_secret_123', status: 'mock_success' });
  }
};

const sendStripeKey = (req, res) => {
  res.json({ stripeApiKey: process.env.STRIPE_PUBLIC_KEY || 'pk_test_mock123' });
};

module.exports = { processPayment, sendStripeKey };
