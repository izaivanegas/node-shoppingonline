const cors = require('cors');
const express = require('express');
require('dotenv').config();

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const app = express();

app.use(express.json());
app.use(cors());

app.get('/', (req, res) => res.send('Server is running.......'));

app.post('/api/create-checkout-session', async (req, res) => {
    try {
        const origin = req.get('origin') || 'http://localhost:4200';
        const items = Array.isArray(req.body) ? req.body : [];

        const lineItems = items.map(item => ({
            price_data: {
                currency: 'usd',
                product_data: { name: item.name, images: [item.imageUrl] },
                unit_amount: Math.round(item.price * 100),
            },
            quantity: item.quantity || 1,
        }));

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: lineItems,
            mode: 'payment',
            success_url: `${origin}/success`,
            cancel_url: `${origin}/cancel`,
        });

        // Devolver la URL completa para redireccionar en el cliente
        res.json({ url: session.url, id: session.id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message || 'Server error' });
    }
});

app.listen(8000, () => console.log('Server started on port 8000'));