# 🍔 FoodFleet – Online Food Ordering Platform

FoodFleet is a full-stack food ordering web application that connects customers with restaurants through a user-friendly platform. Users can explore restaurants, browse menus, add food items to their cart, place orders, and make payments.

The project is developed using React for the frontend and Django REST Framework for the backend, with PostgreSQL as the database.

## 🚀 Features

### User Management
- User registration and login
- Token-based authentication
- User profile management

### Restaurant Management
- View available restaurants
- Add new restaurants
- Update restaurant details
- Delete restaurants
- Search restaurants

### Menu Management
- Browse restaurant menus
- Add new food items
- Update food item details
- Delete menu items
- Search menu items
- Manage item availability

### Shopping Cart
- Add food items to cart
- Update item quantities
- View cart details
- Calculate order totals

### Order Management
- Place food orders
- Store order details
- Calculate total order amounts
- Retrieve order information

### Payment Integration
- Stripe payment integration
- Payment Intent creation
- Payment verification
- Payment status tracking
- Support for COD, UPI and card payment options

## 🛠️ Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Python, Django |
| API | Django REST Framework |
| Database | PostgreSQL |
| Database Hosting | Supabase |
| Authentication | DRF Token Authentication |
| Payment Gateway | Stripe |
| API Testing | Thunder Client |
| Version Control | Git, GitHub |

## 📁 Project Structure

```text
FoodFleet/
│
├── backend/
│   ├── cart/
│   ├── foodfleet/
│   ├── menu/
│   ├── orders/
│   ├── payments/
│   ├── restaurants/
│   ├── users/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── requirements.txt
└── .gitignore
```

## ⚙️ Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- PostgreSQL database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/TAparna31/FoodFleet.git
cd FoodFleet
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the required Python packages:

```bash
pip install -r requirements.txt
```

Configure your backend environment variables in a `.env` file. These include:

- Django secret key
- Database connection settings
- Stripe publishable key
- Stripe secret key

Run database migrations:

```bash
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver
```

Backend URL:

`http://127.0.0.1:8000/`

### 3. Frontend Setup

Open another terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Configure the frontend API base URL in your `.env` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Start the frontend development server:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173/`

## 🔗 API Modules

The backend provides REST API endpoints organized into the following modules:

| Module | Base Endpoint | Purpose |
|---|---|---|
| Users | `/api/users/` | Registration, login and user management |
| Restaurants | `/api/restaurants/` | Restaurant operations |
| Menu | `/api/menu/` | Food menu operations |
| Cart | `/api/cart/` | Shopping cart operations |
| Orders | `/api/orders/` | Order management |
| Payments | `/api/payments/` | Payment processing |

## 💳 Payment Integration

FoodFleet integrates Stripe for online payment processing.

The payment workflow includes:

1. Customer places an order.
2. Backend creates a Stripe PaymentIntent.
3. Frontend uses Stripe to collect payment details.
4. Payment is verified by the backend.
5. Payment status is updated.

Stripe test mode is used during development.

## 🔐 Security

- Token-based authentication
- Environment variables for sensitive configuration
- Git ignore rules for secret files
- Protected API operations

Never commit database passwords, secret keys, or API credentials to GitHub.

## 🔮 Future Enhancements

- Real-time order tracking
- Restaurant ratings and reviews
- Order history and reorder functionality
- Admin dashboard
- Email and SMS notifications
- Improved responsive design
- Production deployment

## 👩‍💻 Author

**T Aparna**

GitHub: [TAparna31](https://github.com/TAparna31)

## 📌 Project Repository

[FoodFleet – GitHub Repository](https://github.com/TAparna31/FoodFleet)
