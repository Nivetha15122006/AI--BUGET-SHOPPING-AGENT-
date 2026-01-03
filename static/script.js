// Global variables
let currentPlan = null;
let allProducts = [];
let selectedProducts = [];
let selectedCategories = [];
let excludedItems = [];
let budgetOverflowData = null;

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    loadHistory();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const section = e.target.textContent.toLowerCase().trim();
            showSection(section);
        });
    });

    // Category buttons
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            toggleCategory(btn);
        });
    });

    // Shopping form
    document.getElementById('shopping-form').addEventListener('submit', generateShoppingPlan);
    
    // Product form
    document.getElementById('add-product-form').addEventListener('submit', addProduct);
    document.getElementById('edit-product-form').addEventListener('submit', updateProduct);
    
    // Search and filter
    document.getElementById('search-products').addEventListener('input', filterProducts);
    document.getElementById('filter-category').addEventListener('change', filterProducts);

    // Clear selection button
    document.getElementById('clear-selection').addEventListener('click', clearAllSelections);
}

// Navigation
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionName).classList.add('active');
    
    // Update nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.toLowerCase().includes(sectionName)) {
            btn.classList.add('active');
        }
    });

    // Load data for specific sections
    if (sectionName === 'products') {
        loadProducts();
    } else if (sectionName === 'history') {
        loadHistory();
    }
}

// Category selection
function toggleCategory(button) {
    const category = button.dataset.category;
    
    if (button.classList.contains('selected')) {
        // Remove category
        button.classList.remove('selected');
        selectedCategories = selectedCategories.filter(c => c !== category);
        removeProductsFromCategory(category);
    } else {
        // Add category
        button.classList.add('selected');
        selectedCategories.push(category);
        loadCategoryProducts(category);
    }
    
    updateProductSelection();
}

// Load products for selected category
async function loadCategoryProducts(category) {
    try {
        const response = await fetch(`/api/products/category/${category}`);
        const products = await response.json();
        
        // Add products to selection area
        const container = document.getElementById('selected-categories');
        const categoryDiv = document.createElement('div');
        categoryDiv.className = 'category-products';
        categoryDiv.dataset.category = category;
        
        categoryDiv.innerHTML = `
            <h4 class="category-title">
                <i class="fas fa-${getCategoryIcon(category)}"></i>
                ${category.charAt(0).toUpperCase() + category.slice(1)}
            </h4>
            <div class="products-grid">
                ${products.map(product => `
                    <div class="product-card" data-product-id="${product.id}">
                        <h4>${product.name}</h4>
                        <div class="product-info">
                            <span class="product-price">₹${product.price}</span>
                            <span class="product-rating">${product.rating}⭐</span>
                        </div>
                        <p><strong>Brand:</strong> ${product.brand}</p>
                        <p><strong>Delivery:</strong> ${product.delivery_days} days</p>
                        <div class="quantity-controls">
                            <button type="button" class="quantity-btn" onclick="decreaseQuantity(${product.id})">-</button>
                            <input type="number" class="quantity-input" value="0" min="0" max="99" 
                                   onchange="updateQuantity(${product.id}, this.value)" data-product-id="${product.id}">
                            <button type="button" class="quantity-btn" onclick="increaseQuantity(${product.id})">+</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        
        container.appendChild(categoryDiv);
        
    } catch (error) {
        console.error('Error loading category products:', error);
    }
}

// Remove products from category
function removeProductsFromCategory(category) {
    const categoryDiv = document.querySelector(`[data-category="${category}"]`);
    if (categoryDiv) {
        categoryDiv.remove();
    }
    
    // Remove from selected products
    selectedProducts = selectedProducts.filter(item => {
        const product = allProducts.find(p => p.id === item.product_id);
        return product && product.category !== category;
    });
}

// Update product selection visibility
function updateProductSelection() {
    const selectionDiv = document.getElementById('product-selection');
    if (selectedCategories.length > 0) {
        selectionDiv.classList.remove('hidden');
    } else {
        selectionDiv.classList.add('hidden');
        document.getElementById('selected-categories').innerHTML = '';
    }
}

// Quantity controls
function increaseQuantity(productId) {
    const input = document.querySelector(`input[data-product-id="${productId}"]`);
    const currentValue = parseInt(input.value) || 0;
    input.value = currentValue + 1;
    updateQuantity(productId, input.value);
}

function decreaseQuantity(productId) {
    const input = document.querySelector(`input[data-product-id="${productId}"]`);
    const currentValue = parseInt(input.value) || 0;
    if (currentValue > 0) {
        input.value = currentValue - 1;
        updateQuantity(productId, input.value);
    }
}

function updateQuantity(productId, quantity) {
    const qty = parseInt(quantity) || 0;
    const productCard = document.querySelector(`[data-product-id="${productId}"]`);
    
    if (qty > 0) {
        productCard.classList.add('selected');
        
        // Add or update in selected products
        const existingIndex = selectedProducts.findIndex(item => item.product_id === productId);
        if (existingIndex >= 0) {
            selectedProducts[existingIndex].quantity = qty;
        } else {
            selectedProducts.push({ product_id: productId, quantity: qty });
        }
    } else {
        productCard.classList.remove('selected');
        
        // Remove from selected products
        selectedProducts = selectedProducts.filter(item => item.product_id !== productId);
    }
}

// Clear all selections
function clearAllSelections() {
    selectedProducts = [];
    selectedCategories = [];
    
    // Reset category buttons
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    
    // Clear product selection area
    document.getElementById('selected-categories').innerHTML = '';
    document.getElementById('product-selection').classList.add('hidden');
    
    // Hide results
    document.getElementById('results').classList.add('hidden');
    
    showNotification('All selections cleared!', 'info');
}

// Shopping plan generation
async function generateShoppingPlan(e) {
    e.preventDefault();
    
    const budget = parseFloat(document.getElementById('budget').value);
    const carryBalance = parseFloat(document.getElementById('carry-balance').value) || 0;
    const mode = document.getElementById('mode').value;
    
    if (selectedProducts.length === 0) {
        showNotification('Please select at least one product with quantity > 0', 'error');
        return;
    }
    
    try {
        const response = await fetch('/api/shopping-plan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                budget,
                selected_items: selectedProducts,
                mode,
                carry_balance: carryBalance,
                excluded_items: excludedItems
            })
        });
        
        const plan = await response.json();
        
        if (plan.budget_overflow) {
            budgetOverflowData = plan;
            displayBudgetOverflow(plan);
        } else {
            currentPlan = { ...plan, budget, carryBalance, mode };
            displayShoppingPlan(plan, budget + carryBalance);
        }
        
    } catch (error) {
        console.error('Error generating plan:', error);
        showNotification('Error generating shopping plan. Please try again.', 'error');
    }
}

function displayBudgetOverflow(plan) {
    // Hide other sections
    document.getElementById('results').classList.add('hidden');
    
    const overflowDiv = document.getElementById('budget-overflow');
    overflowDiv.classList.remove('hidden');
    
    // Overflow message
    const messageDiv = document.getElementById('overflow-message');
    messageDiv.innerHTML = `
        <div class="overflow-message">
            <i class="fas fa-exclamation-triangle"></i>
            ${plan.message}
        </div>
        <div class="budget-stats">
            <div class="stat-item">
                <div class="stat-value">₹${plan.total_cost}</div>
                <div class="stat-label">Total Cost</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">₹${plan.budget}</div>
                <div class="stat-label">Your Budget</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">₹${plan.overflow_amount}</div>
                <div class="stat-label">Over Budget</div>
            </div>
        </div>
    `;
    
    // Items list with exclusion checkboxes
    const itemsDiv = document.getElementById('overflow-items');
    itemsDiv.innerHTML = `
        <h3><i class="fas fa-list-check"></i> Select Items to Exclude</h3>
        <p>Uncheck items you want to exclude from this shopping plan:</p>
        ${plan.all_items.map(item => `
            <div class="overflow-item" data-product-id="${item.id}">
                <div style="display: flex; align-items: center; flex: 1;">
                    <input type="checkbox" class="exclude-checkbox" 
                           onchange="toggleItemExclusion(${item.id})" checked>
                    <div>
                        <h4>${item.name} x${item.quantity}</h4>
                        <p><strong>₹${item.total_price}</strong> (₹${item.price} each)</p>
                        <p>${item.brand} • ${item.rating}⭐ • ${item.delivery_days} days delivery</p>
                    </div>
                </div>
                <div class="suggested-badge ${plan.suggested_exclusions.some(s => s.id === item.id) ? '' : 'hidden'}">
                    Suggested to exclude
                </div>
            </div>
        `).join('')}
        <div class="exclusion-summary">
            <p><strong>Tip:</strong> We suggest excluding the most expensive items first to fit your budget.</p>
        </div>
    `;
    
    overflowDiv.scrollIntoView({ behavior: 'smooth' });
}

function displayShoppingPlan(plan, totalBudget) {
    // Hide overflow section
    document.getElementById('budget-overflow').classList.add('hidden');
    
    const resultsDiv = document.getElementById('results');
    resultsDiv.classList.remove('hidden');
    
    // Summary
    const summaryDiv = document.getElementById('plan-summary');
    summaryDiv.innerHTML = `
        <div class="plan-summary">
            <h3><i class="fas fa-chart-pie"></i> Budget Summary</h3>
            <div class="history-stats">
                <div class="stat-item">
                    <div class="stat-value">₹${totalBudget}</div>
                    <div class="stat-label">Total Budget</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">₹${plan.total_spent}</div>
                    <div class="stat-label">Amount Spent</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">₹${plan.balance}</div>
                    <div class="stat-label">Balance Left</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${plan.selected_products.length}</div>
                    <div class="stat-label">Products Selected</div>
                </div>
            </div>
        </div>
    `;
    
    // Selected products
    const productsDiv = document.getElementById('selected-products');
    productsDiv.innerHTML = `
        <h3><i class="fas fa-shopping-bag"></i> Selected Products</h3>
        <div class="products-grid">
            ${plan.selected_products.map(product => `
                <div class="product-card selected">
                    <h4>${product.name} x${product.quantity}</h4>
                    <div class="product-info">
                        <span class="product-price">₹${product.total_price}</span>
                        <span class="product-rating">${product.rating}⭐</span>
                    </div>
                    <p><strong>Unit Price:</strong> ₹${product.price}</p>
                    <p><strong>Brand:</strong> ${product.brand}</p>
                    <p><strong>Category:</strong> ${product.category}</p>
                    <p><strong>Delivery:</strong> ${product.delivery_days} days</p>
                </div>
            `).join('')}
        </div>
    `;
    
    // Explanations
    const explanationsDiv = document.getElementById('explanations');
    if (plan.explanations.length > 0) {
        explanationsDiv.innerHTML = `
            <h3><i class="fas fa-lightbulb"></i> Why These Products?</h3>
            ${plan.explanations.map(explanation => `
                <div class="explanation-item">${explanation}</div>
            `).join('')}
        `;
    }
    
    // Excluded items reminder
    const remindersDiv = document.getElementById('excluded-reminders');
    if (plan.excluded_for_next && plan.excluded_for_next.length > 0) {
        remindersDiv.innerHTML = `
            <h3><i class="fas fa-bell"></i> Reminder for Next Shopping</h3>
            <p>Don't forget these items for your next shopping trip:</p>
            ${plan.excluded_for_next.map(item => `
                <div class="reminder-item">
                    <div class="reminder-badge">Next Shopping</div>
                    <h4>${item.name} x${item.quantity}</h4>
                    <p><strong>₹${item.total_price}</strong> (₹${item.price} each) • ${item.brand}</p>
                    <p><em>Excluded due to budget constraints</em></p>
                </div>
            `).join('')}
        `;
    } else {
        remindersDiv.innerHTML = '';
    }
    
    // Scroll to results
    resultsDiv.scrollIntoView({ behavior: 'smooth' });
}

// Toggle item exclusion
function toggleItemExclusion(productId) {
    const checkbox = document.querySelector(`[data-product-id="${productId}"] .exclude-checkbox`);
    const itemDiv = document.querySelector(`[data-product-id="${productId}"]`);
    
    if (checkbox.checked) {
        // Include item
        excludedItems = excludedItems.filter(id => id !== productId);
        itemDiv.classList.remove('excluded');
    } else {
        // Exclude item
        if (!excludedItems.includes(productId)) {
            excludedItems.push(productId);
        }
        itemDiv.classList.add('excluded');
    }
    
    // Update exclusion summary
    updateExclusionSummary();
}

// Update exclusion summary
function updateExclusionSummary() {
    if (!budgetOverflowData) return;
    
    let remainingCost = 0;
    budgetOverflowData.all_items.forEach(item => {
        if (!excludedItems.includes(item.id)) {
            remainingCost += item.total_price;
        }
    });
    
    const summaryDiv = document.querySelector('.exclusion-summary');
    const withinBudget = remainingCost <= budgetOverflowData.budget;
    
    summaryDiv.innerHTML = `
        <div class="${withinBudget ? 'success' : 'warning'}">
            <p><strong>Remaining Cost:</strong> ₹${remainingCost}</p>
            <p><strong>Your Budget:</strong> ₹${budgetOverflowData.budget}</p>
            ${withinBudget ? 
                '<p style="color: #2ed573;"><i class="fas fa-check-circle"></i> Within budget! You can proceed.</p>' : 
                `<p style="color: #ff4757;"><i class="fas fa-exclamation-circle"></i> Still ₹${remainingCost - budgetOverflowData.budget} over budget.</p>`
            }
        </div>
    `;
}

// Proceed with exclusions
function proceedWithExclusions() {
    if (!budgetOverflowData) return;
    
    // Regenerate plan with exclusions
    generateShoppingPlan(new Event('submit'));
}

// Save shopping plan and start new
async function savePlan() {
    if (!currentPlan) return;
    
    const excludedForNext = currentPlan.excluded_for_next || [];
    const reminderMessage = excludedForNext.length > 0 ? 
        `Don't forget: ${excludedForNext.map(item => `${item.name} x${item.quantity}`).join(', ')} for next shopping!` : '';
    
    try {
        await fetch('/api/history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                budget_used: currentPlan.budget + currentPlan.carryBalance,
                products: currentPlan.selected_products,
                amount_spent: currentPlan.total_spent,
                balance_leftover: currentPlan.balance,
                mode: currentPlan.mode,
                excluded_items: excludedForNext,
                reminder_message: reminderMessage
            })
        });
        
        if (reminderMessage) {
            showNotification(reminderMessage, 'info');
        }
        showNotification('Shopping plan saved successfully!', 'success');
        
        // Start new shopping
        startNewShopping();
        
    } catch (error) {
        console.error('Error saving plan:', error);
        showNotification('Error saving plan. Please try again.', 'error');
    }
}

// Start new shopping session
function startNewShopping() {
    // Update carry forward balance
    if (currentPlan && currentPlan.balance > 0) {
        document.getElementById('carry-balance').value = currentPlan.balance;
    }
    
    // Clear form
    document.getElementById('budget').value = '';
    document.getElementById('mode').value = '';
    
    // Clear selections
    clearAllSelections();
    
    // Reset variables
    currentPlan = null;
    excludedItems = [];
    budgetOverflowData = null;
    
    // Hide all result sections
    document.getElementById('results').classList.add('hidden');
    document.getElementById('budget-overflow').classList.add('hidden');
    
    showNotification('Ready for new shopping! Previous balance carried forward.', 'info');
}

// Edit plan (go back to selection)
function editPlan() {
    document.getElementById('results').classList.add('hidden');
    document.getElementById('product-selection').scrollIntoView({ behavior: 'smooth' });
}

// Product management
async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        allProducts = await response.json();
        displayProducts(allProducts);
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

function displayProducts(products) {
    const tbody = document.getElementById('products-tbody');
    tbody.innerHTML = products.map(product => `
        <tr>
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>₹${product.price}</td>
            <td>${product.rating}⭐</td>
            <td>${product.delivery_days} days</td>
            <td>${product.brand}</td>
            <td>
                <button class="action-btn" onclick="editProduct(${product.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="action-btn delete" onclick="deleteProduct(${product.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join('');
}

async function addProduct(e) {
    e.preventDefault();
    
    const productData = {
        name: document.getElementById('product-name').value,
        category: document.getElementById('product-category').value,
        price: document.getElementById('product-price').value,
        rating: document.getElementById('product-rating').value,
        delivery_days: document.getElementById('product-delivery').value,
        brand: document.getElementById('product-brand').value
    };
    
    try {
        const response = await fetch('/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });
        
        if (response.ok) {
            document.getElementById('add-product-form').reset();
            loadProducts();
            showNotification('Product added successfully!', 'success');
        }
    } catch (error) {
        console.error('Error adding product:', error);
        showNotification('Error adding product', 'error');
    }
}

function editProduct(id) {
    const product = allProducts.find(p => p.id === id);
    if (!product) return;
    
    document.getElementById('edit-product-id').value = product.id;
    document.getElementById('edit-product-name').value = product.name;
    document.getElementById('edit-product-category').value = product.category;
    document.getElementById('edit-product-price').value = product.price;
    document.getElementById('edit-product-rating').value = product.rating;
    document.getElementById('edit-product-delivery').value = product.delivery_days;
    document.getElementById('edit-product-brand').value = product.brand;
    
    document.getElementById('edit-modal').style.display = 'block';
}

async function updateProduct(e) {
    e.preventDefault();
    
    const id = document.getElementById('edit-product-id').value;
    const productData = {
        name: document.getElementById('edit-product-name').value,
        category: document.getElementById('edit-product-category').value,
        price: document.getElementById('edit-product-price').value,
        rating: document.getElementById('edit-product-rating').value,
        delivery_days: document.getElementById('edit-product-delivery').value,
        brand: document.getElementById('edit-product-brand').value
    };
    
    try {
        const response = await fetch(`/api/products/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });
        
        if (response.ok) {
            closeEditModal();
            loadProducts();
            showNotification('Product updated successfully!', 'success');
        }
    } catch (error) {
        console.error('Error updating product:', error);
        showNotification('Error updating product', 'error');
    }
}

async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
        const response = await fetch(`/api/products/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadProducts();
            showNotification('Product deleted successfully!', 'success');
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        showNotification('Error deleting product', 'error');
    }
}

function closeEditModal() {
    document.getElementById('edit-modal').style.display = 'none';
}

function filterProducts() {
    const search = document.getElementById('search-products').value.toLowerCase();
    const category = document.getElementById('filter-category').value;
    
    let filtered = allProducts;
    
    if (search) {
        filtered = filtered.filter(p => 
            p.name.toLowerCase().includes(search) || 
            p.brand.toLowerCase().includes(search)
        );
    }
    
    if (category) {
        filtered = filtered.filter(p => p.category === category);
    }
    
    displayProducts(filtered);
}

// Shopping history
async function loadHistory() {
    try {
        const response = await fetch('/api/history');
        const history = await response.json();
        displayHistory(history);
    } catch (error) {
        console.error('Error loading history:', error);
    }
}

function displayHistory(history) {
    const container = document.getElementById('history-container');
    
    if (history.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-cart" style="font-size: 4rem; color: #ccc; margin-bottom: 1rem;"></i>
                <p>No shopping history found. Start by creating your first shopping plan!</p>
            </div>
        `;
        return;
    }
    
    // Check for reminders from latest entry
    const latestEntry = history[history.length - 1];
    const remindersDiv = document.getElementById('shopping-reminders');
    
    if (latestEntry.excluded_items && latestEntry.excluded_items.length > 0) {
        remindersDiv.classList.remove('hidden');
        document.getElementById('reminder-items').innerHTML = latestEntry.excluded_items.map(item => `
            <div class="reminder-item pulse">
                <div class="reminder-badge">Don't Forget!</div>
                <h4>${item.name} x${item.quantity}</h4>
                <p><strong>₹${item.total_price}</strong> (₹${item.price} each) • ${item.brand}</p>
                <p><em>Add to your next shopping plan</em></p>
            </div>
        `).join('');
    } else {
        remindersDiv.classList.add('hidden');
    }
    
    container.innerHTML = history.map(entry => `
        <div class="history-item">
            <div class="history-header">
                <h3><i class="fas fa-receipt"></i> Shopping Plan #${entry.id}</h3>
                <div>
                    <span class="history-date">${new Date(entry.date).toLocaleDateString()}</span>
                    <span class="mode-badge">${entry.mode || 'Balanced'}</span>
                </div>
            </div>
            ${entry.reminder_message ? `
                <div class="reminder-message">
                    <i class="fas fa-bell"></i> ${entry.reminder_message}
                </div>
            ` : ''}
            <div class="history-stats">
                <div class="stat-item">
                    <div class="stat-value">₹${entry.budget_used}</div>
                    <div class="stat-label">Budget Used</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">₹${entry.amount_spent}</div>
                    <div class="stat-label">Amount Spent</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">₹${entry.balance_leftover}</div>
                    <div class="stat-label">Balance Left</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value">${entry.products.length}</div>
                    <div class="stat-label">Products</div>
                </div>
            </div>
            <div class="products-grid">
                ${entry.products.map(product => `
                    <div class="product-card">
                        <h4>${product.name} ${product.quantity ? `x${product.quantity}` : ''}</h4>
                        <div class="product-info">
                            <span class="product-price">₹${product.total_price || product.price}</span>
                            <span class="product-rating">${product.rating}⭐</span>
                        </div>
                        <p><strong>Brand:</strong> ${product.brand}</p>
                    </div>
                `).join('')}
            </div>
            ${entry.excluded_items && entry.excluded_items.length > 0 ? `
                <div class="excluded-section">
                    <h4><i class="fas fa-clock"></i> Items for Next Shopping</h4>
                    <div class="excluded-items">
                        ${entry.excluded_items.map(item => `
                            <span class="excluded-tag">${item.name} x${item.quantity}</span>
                        `).join('')}
                    </div>
                </div>
            ` : ''}
        </div>
    `).join('');
}

// Utility functions
function getCategoryIcon(category) {
    const icons = {
        'groceries': 'bread-slice',
        'fruits': 'apple-alt',
        'vegetables': 'carrot',
        'electronics': 'laptop',
        'clothes': 'tshirt',
        'home decor': 'home',
        'supermarket': 'store'
    };
    return icons[category] || 'box';
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        ${message}
    `;
    
    const colors = {
        success: 'linear-gradient(135deg, #2ed573, #17a2b8)',
        error: 'linear-gradient(135deg, #ff4757, #ff3742)',
        info: 'linear-gradient(135deg, #667eea, #764ba2)'
    };
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 2rem;
        border-radius: 15px;
        color: white;
        font-weight: bold;
        z-index: 1000;
        animation: slideInRight 0.3s ease;
        background: ${colors[type] || colors.info};
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        display: flex;
        align-items: center;
        gap: 0.5rem;
        max-width: 400px;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('edit-modal');
    if (event.target === modal) {
        closeEditModal();
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .mode-badge {
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        padding: 0.3rem 0.8rem;
        border-radius: 15px;
        font-size: 0.8rem;
        margin-left: 1rem;
    }
    
    .empty-state {
        text-align: center;
        padding: 3rem;
        color: #666;
    }
    
    .suggested-badge {
        background: linear-gradient(135deg, #ff4757, #ff3742);
        color: white;
        padding: 0.3rem 0.8rem;
        border-radius: 10px;
        font-size: 0.8rem;
        font-weight: bold;
    }
    
    .budget-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 1rem;
        margin-top: 1rem;
    }
    
    .reminder-message {
        background: linear-gradient(135deg, rgba(255, 193, 7, 0.2), rgba(255, 152, 0, 0.2));
        border: 2px solid #ffc107;
        border-radius: 10px;
        padding: 1rem;
        margin-bottom: 1rem;
        color: #856404;
        font-weight: bold;
    }
    
    .excluded-section {
        margin-top: 1.5rem;
        padding-top: 1rem;
        border-top: 2px solid #e1e5e9;
    }
    
    .excluded-items {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-top: 0.5rem;
    }
    
    .excluded-tag {
        background: linear-gradient(135deg, #ffc107, #ff9800);
        color: white;
        padding: 0.3rem 0.8rem;
        border-radius: 15px;
        font-size: 0.8rem;
        font-weight: bold;
    }
`;
document.head.appendChild(style);