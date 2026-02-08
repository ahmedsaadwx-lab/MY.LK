// البيانات الأساسية
const appConfig = {
    name: "نادي كلية الهندسة",
    developer: "أحمد سعد",
    currency: "دينار"
};

// الأسعار الأساسية
const prices = [
    { id: 1, value: 250, label: "250 دينار", quantity: 0 },
    { id: 2, value: 500, label: "500 دينار", quantity: 0 },
    { id: 3, value: 750, label: "750 دينار", quantity: 0 },
    { id: 4, value: 1000, label: "1000 دينار", quantity: 0 },
    { id: 5, value: 1500, label: "1500 دينار", quantity: 0 }
];

// الأوزان والكميات
const weights = [
    { id: "meat", label: "وزن صاج اللحم", unit: "كغ", pricePerUnit: 5000, quantity: 0 },
    { id: "chicken", label: "وزن صاج الدجاج", unit: "كغ", pricePerUnit: 4000, quantity: 0 },
    { id: "stone", label: "عدد الصمون الحجري", unit: "قطعة", pricePerUnit: 250, quantity: 0 },
    { id: "circle", label: "عدد الصمون الدائري", unit: "قطعة", pricePerUnit: 200, quantity: 0 },
    { id: "bread", label: "عدد خبز الصاج", unit: "قطعة", pricePerUnit: 150, quantity: 0 },
    { id: "scraps", label: "عدد الخردة", unit: "قطعة", pricePerUnit: 100, quantity: 0 }
];

// حالة التطبيق
let state = {
    totalPrices: 0,
    totalWeights: 0,
    grandTotal: 0
};

// تهيئة التطبيق
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    loadFromStorage();
    updateTotals();
});

// تهيئة التطبيق
function initializeApp() {
    renderPrices();
    renderWeights();
    setupEventListeners();
}

// إنشاء واجهة الأسعار
function renderPrices() {
    const grid = document.getElementById('prices-grid');
    grid.innerHTML = '';
    
    prices.forEach((price, index) => {
        const priceCard = document.createElement('div');
        priceCard.className = 'price-card';
        priceCard.innerHTML = `
            <div class="price-value">${price.value}</div>
            <div class="controls">
                <button class="btn-control btn-minus" data-index="${index}">
                    <i class="fas fa-minus"></i>
                </button>
                <input type="number" 
                       class="quantity-input" 
                       id="price-${price.id}"
                       value="${price.quantity}"
                       min="0"
                       data-index="${index}">
                <button class="btn-control btn-plus" data-index="${index}">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
            <div class="price-total">
                الإجمالي: <span id="price-total-${price.id}">0</span> ${appConfig.currency}
            </div>
        `;
        grid.appendChild(priceCard);
        updatePriceItemTotal(index);
    });
}

// إنشاء واجهة الأوزان
function renderWeights() {
    const grid = document.getElementById('weights-grid');
    grid.innerHTML = '';
    
    weights.forEach((weight, index) => {
        const weightItem = document.createElement('div');
        weightItem.className = 'weight-item';
        weightItem.innerHTML = `
            <div class="weight-header">
                <div class="weight-label">
                    <i class="fas fa-weight-hanging"></i>
                    ${weight.label}
                </div>
                <div class="unit-price">
                    ${weight.pricePerUnit} ${appConfig.currency}/${weight.unit}
                </div>
            </div>
            <div class="weight-input-group">
                <input type="number" 
                       class="weight-input" 
                       id="weight-${weight.id}"
                       value="${weight.quantity}"
                       min="0"
                       step="${weight.unit === 'كغ' ? '0.1' : '1'}"
                       data-index="${index}"
                       placeholder="أدخل ${weight.unit}">
                <div class="weight-total">
                    الإجمالي: <span id="weight-total-${weight.id}">0</span> ${appConfig.currency}
                </div>
            </div>
        `;
        grid.appendChild(weightItem);
        updateWeightItemTotal(index);
    });
}

// إعداد مستمعي الأحداث
function setupEventListeners() {
    // أزرار زيادة الأسعار
    document.querySelectorAll('.btn-plus').forEach(btn => {
        btn.addEventListener('click', function() {
            const index = parseInt(this.dataset.index);
            increasePriceQuantity(index);
        });
    });
    
    // أزرار نقصان الأسعار
    document.querySelectorAll('.btn-minus').forEach(btn => {
        btn.addEventListener('click', function() {
            const index = parseInt(this.dataset.index);
            decreasePriceQuantity(index);
        });
    });
    
    // حقول إدخال الأسعار
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', function() {
            const index = parseInt(this.dataset.index);
            const value = parseInt(this.value) || 0;
            updatePriceQuantity(index, value);
        });
        
        input.addEventListener('input', function() {
            const index = parseInt(this.dataset.index);
            const value = parseInt(this.value) || 0;
            if (value >= 0) {
                prices[index].quantity = value;
                updatePriceItemTotal(index);
                updateTotals();
                saveToStorage();
            }
        });
    });
    
    // حقول إدخال الأوزان
    document.querySelectorAll('.weight-input').forEach(input => {
        input.addEventListener('change', function() {
            const index = parseInt(this.dataset.index);
            const value = parseFloat(this.value) || 0;
            updateWeightQuantity(index, value);
        });
        
        input.addEventListener('input', function() {
            const index = parseInt(this.dataset.index);
            const value = parseFloat(this.value) || 0;
            if (value >= 0) {
                weights[index].quantity = value;
                updateWeightItemTotal(index);
                updateTotals();
                saveToStorage();
            }
        });
    });
    
    // أزرار التحكم الرئيسية
    document.getElementById('print-btn').addEventListener('click', showReceipt);
    document.getElementById('reset-btn').addEventListener('click', resetAll);
    document.getElementById('history-btn').addEventListener('click', showHistory);
    
    // إغلاق المودالات
    document.getElementById('close-receipt').addEventListener('click', hideReceipt);
    document.getElementById('close-history').addEventListener('click', hideHistory);
    
    // أزرار الإيصال
    document.getElementById('print-receipt-btn').addEventListener('click', printReceipt);
    
    // أزرار السجل
    document.getElementById('clear-history-btn').addEventListener('click', clearHistory);
    document.getElementById('clear-filter').addEventListener('click', clearHistoryFilter);
    document.getElementById('history-date-filter').addEventListener('change', filterHistoryByDate);
    
    // النقر خارج المودال للإغلاق
    window.addEventListener('click', function(event) {
        const receiptModal = document.getElementById('receipt-modal');
        const historyModal = document.getElementById('history-modal');
        
        if (event.target === receiptModal) {
            hideReceipt();
        }
        if (event.target === historyModal) {
            hideHistory();
        }
    });
}

// زيادة كمية السعر
function increasePriceQuantity(index) {
    prices[index].quantity++;
    document.getElementById(`price-${prices[index].id}`).value = prices[index].quantity;
    updatePriceItemTotal(index);
    updateTotals();
    saveToStorage();
    showNotification(`تم زيادة كمية ${prices[index].label}`);
}

// تقليل كمية السعر
function decreasePriceQuantity(index) {
    if (prices[index].quantity > 0) {
        prices[index].quantity--;
        document.getElementById(`price-${prices[index].id}`).value = prices[index].quantity;
        updatePriceItemTotal(index);
        updateTotals();
        saveToStorage();
        showNotification(`تم تقليل كمية ${prices[index].label}`);
    }
}

// تحديث كمية السعر يدوياً
function updatePriceQuantity(index, value) {
    if (value >= 0) {
        prices[index].quantity = value;
        updatePriceItemTotal(index);
        updateTotals();
        saveToStorage();
    }
}

// تحديث كمية الوزن يدوياً
function updateWeightQuantity(index, value) {
    if (value >= 0) {
        weights[index].quantity = value;
        updateWeightItemTotal(index);
        updateTotals();
        saveToStorage();
    }
}

// تحديث المجموع لكل سعر
function updatePriceItemTotal(index) {
    const price = prices[index];
    const total = price.value * price.quantity;
    document.getElementById(`price-total-${price.id}`).textContent = total;
}

// تحديث المجموع لكل وزن
function updateWeightItemTotal(index) {
    const weight = weights[index];
    const total = weight.pricePerUnit * weight.quantity;
    document.getElementById(`weight-total-${weight.id}`).textContent = total.toFixed(0);
}

// تحديث الإجماليات
function updateTotals() {
    // حساب إجمالي الأسعار
    let totalPrices = 0;
    prices.forEach(price => {
        totalPrices += price.value * price.quantity;
    });
    
    // حساب إجمالي الأوزان
    let totalWeights = 0;
    weights.forEach(weight => {
        totalWeights += weight.pricePerUnit * weight.quantity;
    });
    
    // تحديث الحالة
    state.totalPrices = totalPrices;
    state.totalWeights = totalWeights;
    state.grandTotal = totalPrices + totalWeights;
    
    // تحديث العرض
    document.getElementById('total-prices').textContent = `${totalPrices} ${appConfig.currency}`;
    document.getElementById('total-weights').textContent = `${totalWeights.toFixed(0)} ${appConfig.currency}`;
    document.getElementById('grand-total').textContent = `${state.grandTotal.toFixed(0)} ${appConfig.currency}`;
    
    // تحديث البادجات
    document.getElementById('prices-total-badge').textContent = `${totalPrices} ${appConfig.currency}`;
    document.getElementById('weights-total-badge').textContent = `${totalWeights.toFixed(0)} ${appConfig.currency}`;
}

// عرض الإيصال
function showReceipt() {
    // إنشاء محتوى الإيصال
    const receiptContent = document.getElementById('receipt-content');
    const now = new Date();
    const dateStr = now.toLocaleDateString('ar-EG', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }) + ' - ' + now.toLocaleTimeString('ar-EG');
    
    let itemsHtml = '';
    let pricesHtml = '';
    let weightsHtml = '';
    
    // تفاصيل الأسعار
    prices.forEach(price => {
        if (price.quantity > 0) {
            const total = price.value * price.quantity;
            pricesHtml += `
                <div class="receipt-item">
                    <span>${price.label} × ${price.quantity}</span>
                    <span>${total} ${appConfig.currency}</span>
                </div>
            `;
        }
    });
    
    // تفاصيل الأوزان
    weights.forEach(weight => {
        if (weight.quantity > 0) {
            const total = weight.pricePerUnit * weight.quantity;
            weightsHtml += `
                <div class="receipt-item">
                    <span>${weight.label} (${weight.quantity} ${weight.unit})</span>
                    <span>${total.toFixed(0)} ${appConfig.currency}</span>
                </div>
            `;
        }
    });
    
    receiptContent.innerHTML = `
        <div class="receipt-header">
            <h2 class="receipt-title">${appConfig.name}</h2>
            <p class="receipt-date">${dateStr}</p>
            <p>${appConfig.developer}</p>
        </div>
        
        ${pricesHtml ? `
        <div class="receipt-section">
            <h3 class="receipt-section-title">الأسعار الأساسية</h3>
            <div class="receipt-items">
                ${pricesHtml}
            </div>
        </div>
        ` : ''}
        
        ${weightsHtml ? `
        <div class="receipt-section">
            <h3 class="receipt-section-title">الأوزان والكميات</h3>
            <div class="receipt-items">
                ${weightsHtml}
            </div>
        </div>
        ` : ''}
        
        <div class="receipt-total-section">
            <div class="receipt-total-item">
                <span>إجمالي الأسعار:</span>
                <span>${state.totalPrices} ${appConfig.currency}</span>
            </div>
            <div class="receipt-total-item">
                <span>إجمالي الأوزان:</span>
                <span>${state.totalWeights.toFixed(0)} ${appConfig.currency}</span>
            </div>
            <div class="receipt-total-item grand-total">
                <span>الإجمالي النهائي:</span>
                <span>${state.grandTotal.toFixed(0)} ${appConfig.currency}</span>
            </div>
        </div>
    `;
    
    // عرض المودال
    document.getElementById('receipt-modal').style.display = 'flex';
    
    // حفظ في السجل
    saveToHistory(state.grandTotal, dateStr);
}

// إخفاء الإيصال
function hideReceipt() {
    document.getElementById('receipt-modal').style.display = 'none';
}

// طباعة الإيصال
function printReceipt() {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html dir="rtl">
        <head>
            <title>${appConfig.name} - تقرير المبيعات</title>
            <style>
                body {
                    font-family: 'Cairo', sans-serif;
                    padding: 20px;
                    color: #333;
                }
                .header {
                    text-align: center;
                    margin-bottom: 30px;
                    border-bottom: 2px solid #2c3e50;
                    padding-bottom: 20px;
                }
                .title {
                    font-size: 24px;
                    font-weight: bold;
                    color: #2c3e50;
                    margin-bottom: 10px;
                }
                .date {
                    color: #666;
                    margin-bottom: 10px;
                }
                .section {
                    margin-bottom: 25px;
                }
                .section-title {
                    font-size: 18px;
                    color: #3498db;
                    margin-bottom: 15px;
                    border-bottom: 1px solid #eee;
                    padding-bottom: 8px;
                }
                .item {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 10px;
                    padding-bottom: 8px;
                    border-bottom: 1px dashed #eee;
                }
                .total-section {
                    margin-top: 30px;
                    padding-top: 20px;
                    border-top: 2px double #2c3e50;
                }
                .total-item {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 15px;
                    font-size: 18px;
                }
                .grand-total {
                    font-weight: bold;
                    font-size: 22px;
                    color: #2c3e50;
                    background: #f8f9fa;
                    padding: 15px;
                    border-radius: 8px;
                }
                .footer {
                    text-align: center;
                    margin-top: 40px;
                    color: #666;
                    font-size: 14px;
                }
                @media print {
                    @page {
                        margin: 20mm;
                    }
                }
            </style>
        </head>
        <body>
            ${document.getElementById('receipt-content').innerHTML}
            <div class="footer">
                ${appConfig.name} - ${appConfig.developer}<br>
                تم الإنشاء: ${new Date().toLocaleString('ar-EG')}
            </div>
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 500);
}

// عرض سجل المبيعات
function showHistory() {
    document.getElementById('history-modal').style.display = 'flex';
    loadHistory();
}

// إخفاء السجل
function hideHistory() {
    document.getElementById('history-modal').style.display = 'none';
}

// تحميل السجل
function loadHistory() {
    const historyList = document.getElementById('history-list');
    const history = JSON.parse(localStorage.getItem('engineeringClubHistory')) || [];
    const dateFilter = document.getElementById('history-date-filter').value;
    
    let filteredHistory = history;
    
    if (dateFilter) {
        const filterDate = new Date(dateFilter).toLocaleDateString('ar-EG');
        filteredHistory = history.filter(item => {
            const itemDate = new Date(item.id).toLocaleDateString('ar-EG');
            return itemDate === filterDate;
        });
    }
    
    if (filteredHistory.length === 0) {
        historyList.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #666;">
                <i class="fas fa-history" style="font-size: 48px; margin-bottom: 20px;"></i>
                <p>لا توجد مبيعات مسجلة</p>
            </div>
        `;
        return;
    }
    
    historyList.innerHTML = '';
    
    filteredHistory.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div class="history-item-header">
                <div class="history-date">${item.date}</div>
                <div class="history-total">${item.total} ${appConfig.currency}</div>
            </div>
            <div class="history-details">
                ${item.prices.filter(p => p.quantity > 0).length > 0 ? 
                  `أسعار: ${item.prices.filter(p => p.quantity > 0).length} صنف` : ''}
                ${item.weights.filter(w => w.quantity > 0).length > 0 ? 
                  ` | أوزان: ${item.weights.filter(w => w.quantity > 0).length} صنف` : ''}
            </div>
        `;
        
        historyItem.addEventListener('click', () => {
            showNotification(`تم تحميل بيع بتاريخ ${item.date}`);
            // يمكن إضافة تفاصيل أكثر هنا
        });
        
        historyList.appendChild(historyItem);
    });
}

// تصفية السجل حسب التاريخ
function filterHistoryByDate() {
    loadHistory();
}

// مسح تصفية السجل
function clearHistoryFilter() {
    document.getElementById('history-date-filter').value = '';
    loadHistory();
}

// مسح سجل المبيعات
function clearHistory() {
    if (confirm('هل تريد مسح سجل المبيعات بالكامل؟ لا يمكن التراجع عن هذا الإجراء.')) {
        localStorage.removeItem('engineeringClubHistory');
        loadHistory();
        showNotification('تم مسح سجل المبيعات');
    }
}

// حفظ في سجل المبيعات
function saveToHistory(total, dateStr) {
    let history = JSON.parse(localStorage.getItem('engineeringClubHistory')) || [];
    
    history.unshift({
        id: new Date().getTime(),
        date: dateStr,
        total: total,
        prices: prices.map(p => ({...p})),
        weights: weights.map(w => ({...w, total: w.pricePerUnit * w.quantity}))
    });
    
    // الاحتفاظ بـ 100 عملية فقط
    if (history.length > 100) {
        history = history.slice(0, 100);
    }
    
    localStorage.setItem('engineeringClubHistory', JSON.stringify(history));
}

// حفظ البيانات في التخزين المحلي
function saveToStorage() {
    const data = {
        prices: prices.map(p => p.quantity),
        weights: weights.map(w => w.quantity),
        timestamp: new Date().getTime()
    };
    localStorage.setItem('engineeringClubCashier', JSON.stringify(data));
}

// تحميل البيانات من التخزين المحلي
function loadFromStorage() {
    const savedData = localStorage.getItem('engineeringClubCashier');
    if (savedData) {
        try {
            const data = JSON.parse(savedData);
            
            if (data.prices && data.prices.length === prices.length) {
                data.prices.forEach((quantity, index) => {
                    prices[index].quantity = quantity;
                    document.getElementById(`price-${prices[index].id}`).value = quantity;
                    updatePriceItemTotal(index);
                });
            }
            
            if (data.weights && data.weights.length === weights.length) {
                data.weights.forEach((quantity, index) => {
                    weights[index].quantity = quantity;
                    document.getElementById(`weight-${weights[index].id}`).value = quantity;
                    updateWeightItemTotal(index);
                });
            }
            
            updateTotals();
        } catch (e) {
            console.error('خطأ في تحميل البيانات:', e);
        }
    }
}

// تفريغ جميع الحقول
function resetAll() {
    if (confirm('هل تريد تفريغ جميع الحقول؟')) {
        prices.forEach((price, index) => {
            price.quantity = 0;
            document.getElementById(`price-${price.id}`).value = 0;
            updatePriceItemTotal(index);
        });
        
        weights.forEach((weight, index) => {
            weight.quantity = 0;
            document.getElementById(`weight-${weight.id}`).value = 0;
            updateWeightItemTotal(index);
        });
        
        updateTotals();
        saveToStorage();
        showNotification('تم تفريغ جميع الحقول');
    }
}

// عرض الإشعارات
function showNotification(message) {
    const notification = document.getElementById('notification');
    const notificationText = document.getElementById('notification-text');
    
    notificationText.textContent = message;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}