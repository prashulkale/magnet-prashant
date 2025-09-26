# E-com eCommerce Platform


## Features

- Full featured shopping cart
- Top products carousel
- Product pagination
- Product search feature
- User profile with orders
- Checkout process (shipping, payment method, etc)
- Stripe card payments integration
- Database seeder (products & users)

## Usage

- Create a MongoDB database and obtain your `MongoDB URI`
- Create a Stripe account and obtain your API keys - `Publishable key` and `Secret key` (test keys)


### Env Variables

Rename the `.env.example` file to `.env` and add the following

```
NODE_ENV=development
PORT=5000
MONGO_URI=your mongodb uri
JWT_SECRET=your jwt secret
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
```

Change the JWT_SECRET to what you want

### Install Dependencies (frontend & backend)

```
npm install
cd frontend
npm install
```

### Run

```

# Run frontend (:3000)
npm run dev

# Run backend (:5000)
npm run start
```


### Seed Database

You can use the following commands to seed the database with some sample users and products as well as destroy all data

```
# Import data
npm run data:import

# Destroy data
npm run data:destroy
```

```
Sample User Logins



jane@email.com (Customer)
123456
```

---