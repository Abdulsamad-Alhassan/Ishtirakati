// ===== إشتراكات - Ishtirakat Subscription Manager App =====

// ===== Category Configuration =====
const CATEGORIES = {
    entertainment: { emoji: '🎬', label: 'ترفيه' },
    music: { emoji: '🎵', label: 'موسيقى' },
    gaming: { emoji: '🎮', label: 'ألعاب' },
    cloud: { emoji: '☁️', label: 'تخزين سحابي' },
    productivity: { emoji: '💼', label: 'إنتاجية' },
    education: { emoji: '📚', label: 'تعليم' },
    fitness: { emoji: '💪', label: 'رياضة' },
    news: { emoji: '📰', label: 'أخبار' },
    internet: { emoji: '🌐', label: 'إنترنت' },
    phone: { emoji: '📱', label: 'اتصالات' },
    other: { emoji: '📦', label: 'أخرى' }
};

// ===== Currency Configuration =====
const EXCHANGE_RATES = {
    SAR: 1,
    USD: 3.75,
    EUR: 4.10,
    GBP: 4.80,
    AED: 1.02,
    KWD: 12.25,
    BHD: 9.95,
    QAR: 1.03,
    OMR: 9.74,
    JOD: 5.29,
    EGP: 0.08
};

const CURRENCY_SYMBOLS = {
    SAR: 'SAR',
    USD: '$',
    EUR: '€',
    GBP: '£',
    AED: 'AED',
    KWD: 'KWD',
    BHD: 'BHD',
    QAR: 'QAR',
    OMR: 'OMR',
    JOD: 'JOD',
    EGP: 'EGP'
};

// ===== State =====
let subscriptions = [];
let deleteTargetId = null;
let sortAscending = true;

// ===== DOM Elements =====
const elements = {
    modalOverlay: document.getElementById('modalOverlay'),
    deleteModalOverlay: document.getElementById('deleteModalOverlay'),
    subscriptionForm: document.getElementById('subscriptionForm'),
    subscriptionsGrid: document.getElementById('subscriptionsGrid'),
    emptyState: document.getElementById('emptyState'),
    totalAmount: document.getElementById('totalAmount'),
    totalCount: document.getElementById('totalCount'),
    nextPayment: document.getElementById('nextPayment'),
    nextPaymentName: document.getElementById('nextPaymentName'),
    modalTitle: document.getElementById('modalTitle'),
    editId: document.getElementById('editId'),
    subName: document.getElementById('subName'),
    subAmount: document.getElementById('subAmount'),
    subDay: document.getElementById('subDay'),
    subStartDay: document.getElementById('subStartDay'),
    subEndDay: document.getElementById('subEndDay'),
    paymentDateType: document.getElementById('paymentDateType'),
    singleDayFields: document.getElementById('singleDayFields'),
    rangeDayFields: document.getElementById('rangeDayFields'),
    subCategory: document.getElementById('subCategory'),
    otherCategoryGroup: document.getElementById('otherCategoryGroup'),
    otherCategoryName: document.getElementById('otherCategoryName'),
    subCurrency: document.getElementById('subCurrency'),
    colorPicker: document.getElementById('colorPicker'),
    customColor: document.getElementById('customColor'),
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toastMessage'),
    toastIcon: document.getElementById('toastIcon'),
    btnSave: document.getElementById('btnSave')
};

// ===== Local Storage =====
function loadSubscriptions() {
    try {
        const data = localStorage.getItem('ishtirakati_subs');
        subscriptions = data ? JSON.parse(data) : [];
    } catch {
        subscriptions = [];
    }
}

function saveSubscriptions() {
    localStorage.setItem('ishtirakati_subs', JSON.stringify(subscriptions));
}

// ===== Utility Functions =====
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function getSelectedColor() {
    const active = elements.colorPicker.querySelector('.color-option.active');
    const customColor = elements.customColor.value.toUpperCase();
    return active && active.dataset.color.toUpperCase() === customColor
        ? active.dataset.color
        : customColor;
}

function setSelectedColor(color) {
    elements.colorPicker.querySelectorAll('.color-option').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.color === color);
    });
    elements.customColor.value = color || '#6C3CE1';
}

function updateOtherCategoryField() {
    const isOther = elements.subCategory.value === 'other';
    elements.otherCategoryGroup.hidden = !isOther;
    if (!isOther) elements.otherCategoryName.value = '';
}

function updatePaymentDateFields() {
    const isRange = elements.paymentDateType.value === 'range';
    elements.singleDayFields.hidden = isRange;
    elements.rangeDayFields.hidden = !isRange;
    elements.subDay.required = !isRange;
    elements.subStartDay.required = isRange;
    elements.subEndDay.required = isRange;
}

function getDaysUntilPayment(startDay) {
    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    let nextDate;
    if (startDay >= currentDay) {
        nextDate = new Date(currentYear, currentMonth, startDay);
    } else {
        nextDate = new Date(currentYear, currentMonth + 1, startDay);
    }

    const diffTime = nextDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

function getPaymentRange(sub) {
    if (sub.dateType === 'single') {
        return { startDay: sub.day, endDay: sub.day };
    }
    const startDay = sub.startDay || sub.day;
    const endDay = sub.endDay || startDay;
    return { startDay, endDay };
}

function formatPaymentRange(sub) {
    const { startDay, endDay } = getPaymentRange(sub);
    if (startDay === endDay) return `يوم ${startDay}`;
    const nextMonth = endDay < startDay ? ' من الشهر التالي' : '';
    return `من يوم ${startDay} إلى يوم ${endDay}${nextMonth}`;
}

function formatNumber(num) {
    return parseFloat(num).toLocaleString('ar-SA', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// ===== Toast Notifications =====
function showToast(message, type = 'success') {
    elements.toastMessage.textContent = message;
    elements.toastIcon.textContent = type === 'success' ? '✓' : type === 'delete' ? '✕' : 'ℹ';
    elements.toastIcon.style.background = type === 'delete'
        ? 'linear-gradient(135deg, #ef4444, #dc2626)'
        : 'linear-gradient(135deg, #a78bfa, #06b6d4)';

    elements.toast.classList.add('show');
    setTimeout(() => elements.toast.classList.remove('show'), 3000);
}

// ===== Modal Management =====
function openModal(editSub = null) {
    elements.subscriptionForm.reset();
    elements.editId.value = '';
    setSelectedColor('#6C3CE1');

    if (editSub) {
        elements.modalTitle.textContent = 'تعديل الاشتراك';
        elements.btnSave.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M4 9l4 4 6-8" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            تحديث الاشتراك
        `;
        elements.editId.value = editSub.id;
        elements.subName.value = editSub.name;
        elements.subAmount.value = editSub.amount;
        const paymentRange = getPaymentRange(editSub);
        elements.paymentDateType.value = editSub.dateType || (editSub.startDay && editSub.endDay ? 'range' : 'single');
        elements.subDay.value = editSub.day || paymentRange.startDay;
        elements.subStartDay.value = paymentRange.startDay;
        elements.subEndDay.value = paymentRange.endDay;
        elements.subCategory.value = editSub.category;
        elements.otherCategoryName.value = editSub.otherCategoryName || '';
        elements.subCurrency.value = editSub.currency || 'SAR';
        setSelectedColor(editSub.color);
    } else {
        elements.subCurrency.value = 'SAR';
        elements.modalTitle.textContent = 'إضافة اشتراك جديد';
        elements.btnSave.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M4 9l4 4 6-8" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            حفظ الاشتراك
        `;
    }

    updatePaymentDateFields();
    updateOtherCategoryField();

    elements.modalOverlay.classList.add('active');
    setTimeout(() => elements.subName.focus(), 300);
}

function closeModal() {
    elements.modalOverlay.classList.remove('active');
}

function openDeleteModal(id) {
    const sub = subscriptions.find(s => s.id === id);
    if (!sub) return;

    deleteTargetId = id;
    document.getElementById('deleteMessage').textContent =
        `هل أنت متأكد من حذف اشتراك "${sub.name}"؟`;
    elements.deleteModalOverlay.classList.add('active');
}

function closeDeleteModal() {
    elements.deleteModalOverlay.classList.remove('active');
    deleteTargetId = null;
}

// ===== CRUD Operations =====
function addOrUpdateSubscription(e) {
    e.preventDefault();

    const id = elements.editId.value;
    const isRange = elements.paymentDateType.value === 'range';
    const singleDay = parseInt(elements.subDay.value);
    const startDay = isRange ? parseInt(elements.subStartDay.value) : singleDay;
    const endDay = isRange ? parseInt(elements.subEndDay.value) : singleDay;
    const subData = {
        id: id || generateId(),
        name: elements.subName.value.trim(),
        amount: parseFloat(elements.subAmount.value),
        currency: elements.subCurrency.value || 'SAR',
        dateType: isRange ? 'range' : 'single',
        startDay,
        endDay,
        day: startDay,
        category: elements.subCategory.value,
        otherCategoryName: elements.subCategory.value === 'other'
            ? elements.otherCategoryName.value.trim()
            : '',
        color: getSelectedColor(),
        createdAt: id ? subscriptions.find(s => s.id === id)?.createdAt || Date.now() : Date.now()
    };

    if (id) {
        const index = subscriptions.findIndex(s => s.id === id);
        if (index !== -1) {
            subscriptions[index] = subData;
            showToast('تم تحديث الاشتراك بنجاح');
        }
    } else {
        subscriptions.push(subData);
        showToast('تم إضافة الاشتراك بنجاح');
    }

    saveSubscriptions();
    render();
    closeModal();
}

function deleteSubscription() {
    if (!deleteTargetId) return;

    subscriptions = subscriptions.filter(s => s.id !== deleteTargetId);
    saveSubscriptions();
    render();
    closeDeleteModal();
    showToast('تم حذف الاشتراك', 'delete');
}

// ===== Rendering =====
function renderSubscriptionCard(sub) {
    const cat = CATEGORIES[sub.category] || CATEGORIES.other;
    const daysUntil = getDaysUntilPayment(getPaymentRange(sub).startDay);
    const isSoon = daysUntil <= 3;

    const card = document.createElement('div');
    card.className = 'sub-card';
    card.style.animationDelay = `${Math.random() * 0.15}s`;

    card.innerHTML = `
        <div class="sub-card-accent" style="background: ${sub.color}"></div>
        <div class="sub-card-body">
            <div class="sub-card-top">
                <div class="sub-card-info">
                    <div class="sub-card-emoji" style="background: ${sub.color}18">
                        ${cat.emoji}
                    </div>
                    <div>
                        <div class="sub-card-name">${escapeHtml(sub.name)}</div>
                        <div class="sub-card-category">${sub.category === 'other' && sub.otherCategoryName ? escapeHtml(sub.otherCategoryName) : cat.label}</div>
                    </div>
                </div>
                <div class="sub-card-actions">
                    <button class="btn-card-action edit" title="تعديل" data-id="${sub.id}">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <path d="M11.5 2.5l2 2-8 8H3.5v-2l8-8z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
                        </svg>
                    </button>
                    <button class="btn-card-action delete" title="حذف" data-id="${sub.id}">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <path d="M4 4l8 8M12 4L4 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="sub-card-details">
                <div>
                    <div class="sub-card-amount">
                        ${formatNumber(sub.amount)}
                        <span>${CURRENCY_SYMBOLS[sub.currency] || sub.currency || 'ر.س'}</span>
                    </div>
                    ${(sub.currency && sub.currency !== 'SAR') ? `<div style="font-size: 0.8rem; color: var(--text-secondary); margin-top: -2px; margin-bottom: 4px;">≈ ${formatNumber(sub.amount * (EXCHANGE_RATES[sub.currency] || 1))} ر.س</div>` : ''}
                </div>
                <div class="sub-card-date ${isSoon ? 'soon' : ''}">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <rect x="1.5" y="2" width="11" height="10" rx="1.5" stroke="currentColor" stroke-width="1.2"/>
                        <path d="M1.5 5.5h11M4.5 1v2M9.5 1v2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
                    </svg>
                    ${formatPaymentRange(sub)} ${isSoon ? `(بعد ${daysUntil} ${daysUntil === 1 ? 'يوم' : 'أيام'})` : ''}
                </div>
            </div>
        </div>
    `;

    // Event listeners
    card.querySelector('.btn-card-action.edit').addEventListener('click', () => {
        openModal(sub);
    });

    card.querySelector('.btn-card-action.delete').addEventListener('click', () => {
        openDeleteModal(sub.id);
    });

    return card;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function updateSummary() {
    // Total amount in SAR
    const totalSAR = subscriptions.reduce((sum, s) => {
        const rate = EXCHANGE_RATES[s.currency || 'SAR'] || 1;
        return sum + (s.amount * rate);
    }, 0);
    elements.totalAmount.textContent = formatNumber(totalSAR);

    // Count
    elements.totalCount.textContent = subscriptions.length;

    // Next payment
    if (subscriptions.length > 0) {
        let nearest = null;
        let nearestDays = Infinity;

        subscriptions.forEach(sub => {
            const days = getDaysUntilPayment(getPaymentRange(sub).startDay);
            if (days < nearestDays) {
                nearestDays = days;
                nearest = sub;
            }
        });

        if (nearest) {
            if (nearestDays === 0) {
                elements.nextPayment.textContent = 'اليوم!';
            } else if (nearestDays === 1) {
                elements.nextPayment.textContent = 'غداً';
            } else {
                elements.nextPayment.textContent = `${nearestDays} يوم`;
            }
            elements.nextPaymentName.textContent = nearest.name;
        }
    } else {
        elements.nextPayment.textContent = '--';
        elements.nextPaymentName.textContent = 'لا يوجد';
    }
}

function render() {
    // Clear grid
    elements.subscriptionsGrid.innerHTML = '';

    // Toggle empty state
    const isEmpty = subscriptions.length === 0;
    elements.emptyState.style.display = isEmpty ? 'block' : 'none';
    elements.subscriptionsGrid.style.display = isEmpty ? 'none' : 'grid';

    // Render cards
    subscriptions.forEach(sub => {
        elements.subscriptionsGrid.appendChild(renderSubscriptionCard(sub));
    });

    // Update summary
    updateSummary();
}

// ===== Sorting =====
function sortByDate() {
    sortAscending = !sortAscending;
    subscriptions.sort((a, b) => {
        const daysA = getDaysUntilPayment(getPaymentRange(a).startDay);
        const daysB = getDaysUntilPayment(getPaymentRange(b).startDay);
        return sortAscending ? daysA - daysB : daysB - daysA;
    });
    saveSubscriptions();
    render();
    showToast(sortAscending ? 'تم الترتيب: الأقرب أولاً' : 'تم الترتيب: الأبعد أولاً', 'info');
}

// ===== Event Listeners =====
function initEventListeners() {
    // Open modal buttons
    document.getElementById('btnOpenModal').addEventListener('click', () => openModal());
    document.getElementById('btnAddFirst').addEventListener('click', () => openModal());

    // Close modal
    document.getElementById('btnCloseModal').addEventListener('click', closeModal);
    document.getElementById('btnCancel').addEventListener('click', closeModal);
    elements.modalOverlay.addEventListener('click', (e) => {
        if (e.target === elements.modalOverlay) closeModal();
    });

    // Delete modal
    document.getElementById('btnDeleteConfirm').addEventListener('click', deleteSubscription);
    document.getElementById('btnDeleteCancel').addEventListener('click', closeDeleteModal);
    elements.deleteModalOverlay.addEventListener('click', (e) => {
        if (e.target === elements.deleteModalOverlay) closeDeleteModal();
    });

    // Form submit
    elements.subscriptionForm.addEventListener('submit', addOrUpdateSubscription);

    // Optional custom category name
    elements.subCategory.addEventListener('change', updateOtherCategoryField);
    elements.paymentDateType.addEventListener('change', updatePaymentDateFields);

    // Color picker
    elements.colorPicker.addEventListener('click', (e) => {
        const btn = e.target.closest('.color-option');
        if (!btn) return;
        elements.colorPicker.querySelectorAll('.color-option').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        elements.customColor.value = btn.dataset.color;
    });

    // Full browser color wheel
    elements.customColor.addEventListener('input', (e) => {
        setSelectedColor(e.target.value.toUpperCase());
    });

    // Sort
    document.getElementById('btnSortByDate').addEventListener('click', sortByDate);

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (elements.deleteModalOverlay.classList.contains('active')) {
                closeDeleteModal();
            } else if (elements.modalOverlay.classList.contains('active')) {
                closeModal();
            }
        }
    });
}

// ===== Initialize =====
function init() {
    loadSubscriptions();
    initEventListeners();
    render();
}

document.addEventListener('DOMContentLoaded', init);
