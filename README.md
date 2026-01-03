# Budget Shopping Assistant Web App

A full-stack web application that helps users plan their shopping within budget constraints using AI-powered recommendations and multi-criteria decision making.

## 🌟 Features

- **Smart Budget Allocation**: Automatically distributes budget across selected categories
- **AI Shopping Recommendations**: Uses MCDM (Multi-Criteria Decision Making) for optimal product selection
- **Preference Modes**: Save More, Balanced, and Luxury shopping modes
- **Wishlist Management**: Add products with priority levels (high/medium/low)
- **Product Database**: Full CRUD operations with search and filtering
- **Shopping History**: Track past purchases and carry forward balances
- **Responsive Design**: Works on desktop and mobile devices

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- MySQL (optional - starts with in-memory data)

### Installation

1. **Clone/Download the project**
   ```bash
   cd "AI -BUGET SHOPPING AGENT"
   ```

2. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application**
   ```bash
   python app.py
   ```

4. **Open your browser**
   Navigate to: http://localhost:3002

## 📂 Project Structure

```
AI -BUGET SHOPPING AGENT/
├── app.py                 # Flask backend server
├── requirements.txt       # Python dependencies
├── schema.sql            # MySQL database schema
├── README.md             # This file
├── templates/
│   └── index.html        # Main HTML template
└── static/
    ├── style.css         # Responsive CSS with animations
    └── script.js         # Frontend JavaScript
```

## 🎯 How to Use

### 1. Plan Your Shopping
- Enter your total budget
- Add any carry-forward balance from previous shopping
- Select shopping categories (groceries, fruits, electronics, etc.)
- Choose preference mode:
  - **Save More**: Prioritizes cheapest items
  - **Balanced**: Balances price and quality
  - **Luxury**: Focuses on high-quality/brand items
- Add wishlist items with priority levels

### 2. Get AI Recommendations
- System allocates budget across categories
- Selects optimal products based on:
  - Price
  - Quality (rating)
  - Delivery time
  - Brand reliability
- Provides explanations for each choice
- Suggests items to defer if budget is tight

### 3. Manage Products
- Add new products to the database
- Edit existing product details
- Delete products
- Search and filter products by name/category

### 4. Track History
- View past shopping plans
- See budget utilization
- Carry forward unused balance to next shopping

## 🔧 Database Setup (Optional)

To use MySQL instead of in-memory data:

1. **Create database**
   ```sql
   mysql -u root -p < schema.sql
   ```

2. **Update app.py**
   Replace the in-memory data section with MySQL connection code.

## 🎨 Key Technologies

- **Backend**: Python Flask
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Database**: MySQL (with in-memory fallback)
- **Styling**: Responsive design with CSS Grid/Flexbox
- **Animations**: CSS transitions and keyframes

## 📱 Responsive Design

The app is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

## 🤖 AI Decision Making

The system uses Multi-Criteria Decision Making (MCDM) with the following factors:
- **Price**: Cost optimization based on mode
- **Quality**: Product ratings and reviews
- **Delivery Time**: Faster delivery preference
- **Brand Reliability**: Trusted brand prioritization

## 🔄 Example User Flow

1. User enters ₹5000 budget for groceries, fruits, clothes, gifts
2. Selects "Balanced" mode
3. Adds "Perfume (high priority)" and "Bananas (low priority)" to wishlist
4. System generates plan:
   - Allocates ~₹1250 per category
   - Picks Perfume despite high price (high priority)
   - May defer Bananas if budget is tight (low priority)
   - Explains each product choice
5. Final result: Spent ₹4700, Balance ₹300 carried forward

## 🚀 Future Enhancements

- MySQL database integration
- User authentication
- Advanced filtering options
- Price comparison with external APIs
- Mobile app version
- Export shopping lists

## 📄 License

This project is open source and available under the MIT License.