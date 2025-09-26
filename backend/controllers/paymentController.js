import stripe from '../utils/stripe.js';

// Verify Stripe webhook signature and process events
const handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error('Missing STRIPE_WEBHOOK_SECRET in environment');
    return res.status(500).send('Webhook configuration error');
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('Stripe webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        // Optional: update order status if metadata contains orderId
        const { orderId } = paymentIntent.metadata || {};
        if (orderId) {
          // Use shared controller helper to ensure consistent updates
          const { markOrderPaid } = await import('./orderController.js');
          await markOrderPaid(orderId, {
            id: paymentIntent.id,
            status: paymentIntent.status,
            update_time: new Date().toISOString(),
            email_address: paymentIntent.receipt_email || paymentIntent.customer_email,
          });
        }
        break;
      }
      case 'payment_intent.payment_failed': {
        // You can log or handle failures as needed
        const paymentIntent = event.data.object;
        console.warn('Payment failed for intent:', paymentIntent.id);
        break;
      }
      default:
        // Handle other event types as needed
        break;
    }
  } catch (e) {
    console.error('Error processing Stripe webhook:', e);
    return res.status(500).send('Webhook handler error');
  }

  res.json({ received: true });
};

const createPaymentIntent = async (req, res) => {
  try {
    const { amount, currency = 'usd', customer_email, orderId, userId } = req.body;

    if (!amount || isNaN(amount)) {
      return res.status(400).json({
        status: 'error',
        message: 'Amount is required and must be a number.',
        statusCode: 400,
      });
    }

    const amountInMinorUnits = Math.round(Number(amount) * 100);

    // Stripe requires at least 50 cents (or equivalent) for card charges
    if (amountInMinorUnits < 50) {
      return res.status(400).json({
        status: 'error',
        message: 'Amount must be at least $0.50 (or equivalent).',
        statusCode: 400,
      });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInMinorUnits,
      currency,
      automatic_payment_methods: {
        enabled: true,
        allow_redirects: 'never',
      },
      receipt_email: customer_email,
      metadata: {
        ...(orderId ? { orderId } : {}),
        ...(userId ? { userId } : {}),
      },
    });

    res.status(200).json({
      status: 'success',
      message: 'Payment Intent created successfully!',
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      paymentStatus: paymentIntent.status,
    });
  } catch (error) {
    console.error('Create Payment Error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal Server Error',
      error: error.message,
      statusCode: 500,
    });
  }
};

const checkPaymentStatus = async (req, res) => {
  try {
    const { paymentIntentId } = req.body;

    if (!paymentIntentId) {
      return res.status(400).json({
        status: 'error',
        message: 'Payment Intent ID is required',
        statusCode: 400,
      });
    }

    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);

    res.status(200).json({
      status: intent.status,
      message: 'Payment status retrieved successfully!',
      amount: intent.amount / 100,
      currency: intent.currency,
      statusCode: 200,
    });
  } catch (error) {
    console.error('Check Payment Error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal Server Error',
      error: error.message,
      statusCode: 500,
    });
  }
};

const confirmPayment = async (req, res) => {
  try {
    const { paymentIntentId } = req.body;

    if (!paymentIntentId) {
      return res.status(400).json({
        status: 'error',
        message: 'Payment Intent ID is required',
        statusCode: 400,
      });
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded') {
      return res.status(400).json({
        status: 'error',
        message: `Payment not succeeded. Current status: ${paymentIntent.status}`,
        statusCode: 400,
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Payment verified successfully!',
      payment: {
        id: paymentIntent.id,
        amount: paymentIntent.amount / 100,
        currency: paymentIntent.currency,
        status: paymentIntent.status,
      },
      statusCode: 200,
    });
  } catch (error) {
    console.error('Confirm Payment Error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to confirm payment.',
      error: error.message,
      statusCode: 500,
    });
  }
};

export default {
  createPaymentIntent,
  checkPaymentStatus,
  confirmPayment,
  handleStripeWebhook,
};


