from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import json
from datetime import datetime
import random

app = Flask(__name__)
CORS(app)

# In-memory data storage (will be replaced with MySQL later)
products = [
    # Groceries
    {"id": 1, "name": "Basmati Rice 5kg", "category": "groceries", "price": 1200, "rating": 4.6, "delivery_days": 2, "brand": "India Gate"},
    {"id": 2, "name": "Wheat Flour 10kg", "category": "groceries", "price": 450, "rating": 4.5, "delivery_days": 2, "brand": "Aashirvaad"},
    {"id": 3, "name": "Sugar 1kg", "category": "groceries", "price": 45, "rating": 4.2, "delivery_days": 1, "brand": "Madhur"},
    {"id": 4, "name": "Cooking Oil 1L", "category": "groceries", "price": 120, "rating": 4.3, "delivery_days": 2, "brand": "Fortune"},
    {"id": 5, "name": "Dal Toor 1kg", "category": "groceries", "price": 180, "rating": 4.4, "delivery_days": 2, "brand": "Tata Sampann"},
    {"id": 6, "name": "Salt 1kg", "category": "groceries", "price": 25, "rating": 4.1, "delivery_days": 1, "brand": "Tata"},
    {"id": 7, "name": "Tea 250g", "category": "groceries", "price": 180, "rating": 4.5, "delivery_days": 2, "brand": "Tata Tea"},
    {"id": 8, "name": "Coffee 200g", "category": "groceries", "price": 320, "rating": 4.6, "delivery_days": 2, "brand": "Nescafe"},
    
    # Fruits
    {"id": 9, "name": "Bananas 1kg", "category": "fruits", "price": 80, "rating": 4.2, "delivery_days": 1, "brand": "Fresh Farm"},
    {"id": 10, "name": "Apples 1kg", "category": "fruits", "price": 180, "rating": 4.4, "delivery_days": 1, "brand": "Kashmir"},
    {"id": 11, "name": "Oranges 1kg", "category": "fruits", "price": 120, "rating": 4.3, "delivery_days": 1, "brand": "Nagpur"},
    {"id": 12, "name": "Grapes 500g", "category": "fruits", "price": 150, "rating": 4.4, "delivery_days": 1, "brand": "Maharashtra"},
    {"id": 13, "name": "Mangoes 1kg", "category": "fruits", "price": 200, "rating": 4.7, "delivery_days": 1, "brand": "Alphonso"},
    {"id": 14, "name": "Pomegranate 500g", "category": "fruits", "price": 180, "rating": 4.5, "delivery_days": 1, "brand": "Fresh"},
    {"id": 15, "name": "Pineapple 1pc", "category": "fruits", "price": 60, "rating": 4.2, "delivery_days": 1, "brand": "Fresh"},
    {"id": 16, "name": "Watermelon 2kg", "category": "fruits", "price": 80, "rating": 4.1, "delivery_days": 1, "brand": "Fresh"},
    
    # Vegetables
    {"id": 17, "name": "Tomatoes 1kg", "category": "vegetables", "price": 40, "rating": 4.0, "delivery_days": 1, "brand": "Local Farm"},
    {"id": 18, "name": "Onions 2kg", "category": "vegetables", "price": 60, "rating": 3.9, "delivery_days": 1, "brand": "Local Farm"},
    {"id": 19, "name": "Potatoes 2kg", "category": "vegetables", "price": 80, "rating": 4.0, "delivery_days": 1, "brand": "Local Farm"},
    {"id": 20, "name": "Carrots 1kg", "category": "vegetables", "price": 50, "rating": 4.1, "delivery_days": 1, "brand": "Fresh Farm"},
    {"id": 21, "name": "Spinach 500g", "category": "vegetables", "price": 30, "rating": 4.2, "delivery_days": 1, "brand": "Organic"},
    {"id": 22, "name": "Cauliflower 1kg", "category": "vegetables", "price": 45, "rating": 4.0, "delivery_days": 1, "brand": "Fresh"},
    {"id": 23, "name": "Green Beans 500g", "category": "vegetables", "price": 60, "rating": 4.1, "delivery_days": 1, "brand": "Fresh"},
    {"id": 24, "name": "Bell Peppers 500g", "category": "vegetables", "price": 80, "rating": 4.3, "delivery_days": 1, "brand": "Fresh"},
    
    # Electronics
    {"id": 25, "name": "Samsung Galaxy Buds", "category": "electronics", "price": 8999, "rating": 4.4, "delivery_days": 3, "brand": "Samsung"},
    {"id": 26, "name": "Bluetooth Speaker", "category": "electronics", "price": 1999, "rating": 4.3, "delivery_days": 3, "brand": "JBL"},
    {"id": 27, "name": "Wireless Mouse", "category": "electronics", "price": 899, "rating": 4.2, "delivery_days": 2, "brand": "Logitech"},
    {"id": 28, "name": "Headphones", "category": "electronics", "price": 2499, "rating": 4.5, "delivery_days": 3, "brand": "Sony"},
    {"id": 29, "name": "Power Bank 10000mAh", "category": "electronics", "price": 1299, "rating": 4.3, "delivery_days": 2, "brand": "Mi"},
    {"id": 30, "name": "USB Cable", "category": "electronics", "price": 299, "rating": 4.1, "delivery_days": 2, "brand": "Belkin"},
    {"id": 31, "name": "Phone Case", "category": "electronics", "price": 599, "rating": 4.2, "delivery_days": 2, "brand": "Spigen"},
    {"id": 32, "name": "Tablet Stand", "category": "electronics", "price": 799, "rating": 4.0, "delivery_days": 3, "brand": "Generic"},
    
    # Clothes
    {"id": 33, "name": "Cotton T-Shirt", "category": "clothes", "price": 599, "rating": 4.3, "delivery_days": 4, "brand": "H&M"},
    {"id": 34, "name": "Jeans", "category": "clothes", "price": 1899, "rating": 4.4, "delivery_days": 4, "brand": "Levi's"},
    {"id": 35, "name": "Formal Shirt", "category": "clothes", "price": 1299, "rating": 4.4, "delivery_days": 4, "brand": "Arrow"},
    {"id": 36, "name": "Casual Dress", "category": "clothes", "price": 1599, "rating": 4.5, "delivery_days": 5, "brand": "Zara"},
    {"id": 37, "name": "Sports Shoes", "category": "clothes", "price": 2999, "rating": 4.6, "delivery_days": 3, "brand": "Nike"},
    {"id": 38, "name": "Winter Jacket", "category": "clothes", "price": 3499, "rating": 4.5, "delivery_days": 5, "brand": "Adidas"},
    {"id": 39, "name": "Cotton Socks 3-Pack", "category": "clothes", "price": 299, "rating": 4.2, "delivery_days": 3, "brand": "Jockey"},
    {"id": 40, "name": "Belt", "category": "clothes", "price": 899, "rating": 4.3, "delivery_days": 3, "brand": "Woodland"},
    
    # Home Decor
    {"id": 41, "name": "Wall Clock", "category": "home decor", "price": 899, "rating": 4.0, "delivery_days": 3, "brand": "Ajanta"},
    {"id": 42, "name": "Photo Frame", "category": "home decor", "price": 299, "rating": 4.0, "delivery_days": 2, "brand": "Nilkamal"},
    {"id": 43, "name": "Cushion Cover", "category": "home decor", "price": 399, "rating": 4.1, "delivery_days": 3, "brand": "Urban Ladder"},
    {"id": 44, "name": "Table Lamp", "category": "home decor", "price": 1299, "rating": 4.3, "delivery_days": 3, "brand": "Philips"},
    {"id": 45, "name": "Flower Vase", "category": "home decor", "price": 599, "rating": 4.2, "delivery_days": 3, "brand": "Ceramic"},
    {"id": 46, "name": "Wall Art", "category": "home decor", "price": 1599, "rating": 4.4, "delivery_days": 4, "brand": "Canvas"},
    {"id": 47, "name": "Curtains", "category": "home decor", "price": 1899, "rating": 4.3, "delivery_days": 4, "brand": "IKEA"},
    {"id": 48, "name": "Carpet 4x6 ft", "category": "home decor", "price": 2999, "rating": 4.5, "delivery_days": 5, "brand": "Carpet Plus"},
    
    # Supermarket Items
    {"id": 49, "name": "Washing Powder 1kg", "category": "supermarket", "price": 180, "rating": 4.2, "delivery_days": 2, "brand": "Surf Excel"},
    {"id": 50, "name": "Detergent Liquid 1L", "category": "supermarket", "price": 299, "rating": 4.3, "delivery_days": 2, "brand": "Ariel"},
    {"id": 51, "name": "Toilet Paper 4-Pack", "category": "supermarket", "price": 199, "rating": 4.1, "delivery_days": 2, "brand": "Charmin"},
    {"id": 52, "name": "Toothpaste", "category": "supermarket", "price": 89, "rating": 4.4, "delivery_days": 2, "brand": "Colgate"},
    {"id": 53, "name": "Shampoo 400ml", "category": "supermarket", "price": 299, "rating": 4.3, "delivery_days": 2, "brand": "Head & Shoulders"},
    {"id": 54, "name": "Body Soap 3-Pack", "category": "supermarket", "price": 149, "rating": 4.2, "delivery_days": 2, "brand": "Dove"},
    {"id": 55, "name": "Dish Soap 500ml", "category": "supermarket", "price": 99, "rating": 4.1, "delivery_days": 2, "brand": "Vim"},
    {"id": 56, "name": "Floor Cleaner 1L", "category": "supermarket", "price": 149, "rating": 4.2, "delivery_days": 2, "brand": "Lizol"},
    {"id": 57, "name": "Kitchen Towels", "category": "supermarket", "price": 79, "rating": 4.0, "delivery_days": 2, "brand": "Bounty"},
    {"id": 58, "name": "Aluminum Foil", "category": "supermarket", "price": 129, "rating": 4.1, "delivery_days": 2, "brand": "Reynolds"},
    {"id": 59, "name": "Plastic Bags 50-Pack", "category": "supermarket", "price": 99, "rating": 3.9, "delivery_days": 2, "brand": "Generic"},
    {"id": 60, "name": "Batteries AA 4-Pack", "category": "supermarket", "price": 199, "rating": 4.3, "delivery_days": 2, "brand": "Duracell"}
]

shopping_history = []
next_product_id = 61

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/products', methods=['GET'])
def get_products():
    search = request.args.get('search', '').lower()
    category = request.args.get('category', '')
    
    filtered_products = products
    if search:
        filtered_products = [p for p in filtered_products if search in p['name'].lower() or search in p['category'].lower()]
    if category:
        filtered_products = [p for p in filtered_products if p['category'] == category]
    
    return jsonify(filtered_products)

@app.route('/api/products/category/<category>', methods=['GET'])
def get_products_by_category(category):
    category_products = [p for p in products if p['category'] == category]
    return jsonify(category_products)

@app.route('/api/products', methods=['POST'])
def add_product():
    global next_product_id
    data = request.json
    new_product = {
        "id": next_product_id,
        "name": data['name'],
        "category": data['category'],
        "price": float(data['price']),
        "rating": float(data['rating']),
        "delivery_days": int(data['delivery_days']),
        "brand": data['brand']
    }
    products.append(new_product)
    next_product_id += 1
    return jsonify(new_product), 201

@app.route('/api/products/<int:product_id>', methods=['PUT'])
def update_product(product_id):
    data = request.json
    for product in products:
        if product['id'] == product_id:
            product.update({
                "name": data['name'],
                "category": data['category'],
                "price": float(data['price']),
                "rating": float(data['rating']),
                "delivery_days": int(data['delivery_days']),
                "brand": data['brand']
            })
            return jsonify(product)
    return jsonify({"error": "Product not found"}), 404

@app.route('/api/products/<int:product_id>', methods=['DELETE'])
def delete_product(product_id):
    global products
    products = [p for p in products if p['id'] != product_id]
    return jsonify({"message": "Product deleted"})

@app.route('/api/shopping-plan', methods=['POST'])
def generate_shopping_plan():
    data = request.json
    budget = float(data['budget'])
    selected_items = data.get('selected_items', [])
    mode = data['mode']
    carry_balance = float(data.get('carry_balance', 0))
    excluded_items = data.get('excluded_items', [])
    
    total_budget = budget + carry_balance
    
    # Calculate total cost of all selected items
    all_items_cost = 0
    all_items_details = []
    
    for item in selected_items:
        if item['product_id'] in excluded_items:
            continue
            
        product = next((p for p in products if p['id'] == item['product_id']), None)
        if product:
            item_total = product['price'] * item['quantity']
            all_items_cost += item_total
            
            product_with_qty = product.copy()
            product_with_qty['quantity'] = item['quantity']
            product_with_qty['total_price'] = item_total
            all_items_details.append(product_with_qty)
    
    # Check if total cost exceeds budget
    if all_items_cost > total_budget:
        # Return budget overflow response
        overflow_amount = all_items_cost - total_budget
        
        # Sort items by price (descending) to suggest expensive items for exclusion
        suggested_exclusions = sorted(all_items_details, key=lambda x: x['total_price'], reverse=True)[:3]
        
        return jsonify({
            "budget_overflow": True,
            "total_cost": all_items_cost,
            "budget": total_budget,
            "overflow_amount": overflow_amount,
            "all_items": all_items_details,
            "suggested_exclusions": suggested_exclusions,
            "message": f"Your selected items cost ₹{all_items_cost}, which exceeds your budget of ₹{total_budget} by ₹{overflow_amount}. Please exclude some items to proceed."
        })
    
    # Process items normally if within budget
    selected_products = []
    total_spent = 0
    explanations = []
    excluded_for_next = []
    
    # Add excluded items to reminder list
    for excluded_id in excluded_items:
        for item in selected_items:
            if item['product_id'] == excluded_id:
                product = next((p for p in products if p['id'] == excluded_id), None)
                if product:
                    excluded_item = product.copy()
                    excluded_item['quantity'] = item['quantity']
                    excluded_item['total_price'] = product['price'] * item['quantity']
                    excluded_for_next.append(excluded_item)
                break
    
    # Process remaining items
    for item_detail in all_items_details:
        selected_products.append(item_detail)
        total_spent += item_detail['total_price']
        
        # Generate explanation based on mode
        if mode == "Save More":
            explanations.append(f"{item_detail['name']} x{item_detail['quantity']} chosen for ₹{item_detail['total_price']} as an affordable option")
        elif mode == "Luxury":
            explanations.append(f"{item_detail['name']} x{item_detail['quantity']} chosen for ₹{item_detail['total_price']} due to high rating ({item_detail['rating']}⭐) and premium quality")
        else:  # Balanced
            explanations.append(f"{item_detail['name']} x{item_detail['quantity']} chosen for ₹{item_detail['total_price']} offering good value with {item_detail['rating']}⭐ rating")
    
    balance = total_budget - total_spent
    
    return jsonify({
        "budget_overflow": False,
        "selected_products": selected_products,
        "total_spent": total_spent,
        "balance": balance,
        "explanations": explanations,
        "excluded_for_next": excluded_for_next
    })

@app.route('/api/history', methods=['GET'])
def get_history():
    return jsonify(shopping_history)

@app.route('/api/history', methods=['POST'])
def save_history():
    data = request.json
    history_entry = {
        "id": len(shopping_history) + 1,
        "date": datetime.now().isoformat(),
        "budget_used": data['budget_used'],
        "products": data['products'],
        "amount_spent": data['amount_spent'],
        "balance_leftover": data['balance_leftover'],
        "mode": data.get('mode', 'Balanced'),
        "excluded_items": data.get('excluded_items', []),
        "reminder_message": data.get('reminder_message', '')
    }
    shopping_history.append(history_entry)
    return jsonify(history_entry), 201

if __name__ == '__main__':
    app.run(host='localhost', port=3002, debug=True)