// orderState.js — Master Order Manager (User-Specific)

window.OrderManager = {
    
    // Internal helper to get active user from DB
    _getActiveUser: function() {
        const email = localStorage.getItem('currentUserEmail');
        if (!email) return null;
        const db = JSON.parse(localStorage.getItem('usersDb') || '{}');
        return db[email] || null;
    },

    // Internal helper to save active user back to DB
    _saveActiveUser: function(user) {
        let emailKey = user.email || localStorage.getItem('currentUserEmail');
        if (!emailKey) return;
        const db = JSON.parse(localStorage.getItem('usersDb') || '{}');
        db[emailKey] = user;
        localStorage.setItem('usersDb', JSON.stringify(db));
    },

    // Get ALL orders for the current user or guest
    getAllOrders: function () {
        const user = this._getActiveUser();
        
        // If logged in, ONLY show user-specific orders
        // (This prevents overlap between different users on the same machine)
        if (user) {
            return user.orders || []; 
        }
        
        // If guest, show global orders from smartecom_orders
        let guestOrders = [];
        try { guestOrders = JSON.parse(localStorage.getItem('smartecom_orders') || '[]'); } catch(e) {}
        return guestOrders;
    },

    getOrderById: function (id) {
        const all = this.getAllOrders();
        return all.find(o => o.id === id || o.orderId === id) || null;
    },

    addOrder: function(orderData) {
        const displayOrder = this._convertCartOrder(orderData);
        
        // ALWAYS save to guest/global storage so orders page can always find it
        let guestOrders = [];
        try { guestOrders = JSON.parse(localStorage.getItem('smartecom_orders') || '[]'); } catch(e) {}
        guestOrders.unshift(displayOrder);
        localStorage.setItem('smartecom_orders', JSON.stringify(guestOrders));
        
        // Also save to user profile if logged in
        const user = this._getActiveUser();
        if (user) {
            if (!user.orders) user.orders = [];
            const alreadyExists = user.orders.find(o => o.id === displayOrder.id);
            if (!alreadyExists) {
                user.orders.unshift(displayOrder);
                this._saveActiveUser(user);
            }
        }
        
        return true;
    },

    _convertCartOrder: function (o) {
        const date = new Date(o.placedAt || Date.now());
        const dateStr = date.toLocaleDateString('en-IN', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
        const firstItem = (o.items && o.items[0]) || {};
        const allTitles = o.items ? o.items.map(i => i.name).join(', ') : 'Order Items';
        const truncated = allTitles.length > 80 ? allTitles.substring(0, 80) + '...' : allTitles;

        return {
            id: o.orderId || ('ORD-' + Date.now()),
            orderId: o.orderId || ('ORD-' + Date.now()),
            placedDate: dateStr,
            total: '₹' + (o.total || 0).toLocaleString(),
            rawTotal: o.total,
            shipTo: (o.address && o.address.name) || 'Customer',
            title: truncated,
            image: firstItem.image || '📦',
            status: o.status || 'Confirmed',
            itemCount: o.items ? o.items.length : 1,
            address: o.address,
            payment: o.payment,
            items: o.items,
            subtotal: o.subtotal,
            gst: o.gst,
            shipping: o.shipping,
            isCartOrder: true,
            timeline: [
                { stage: 'Order Placed',     date: dateStr, completed: true },
                { stage: 'Order Confirmed',  date: 'Being prepared', completed: true },
                { stage: 'Shipped',          date: 'Expected soon', completed: false },
                { stage: 'Out for Delivery', date: 'Upcoming',      completed: false },
                { stage: 'Delivered',        date: 'Pending',       completed: false }
            ]
        };
    },

    cancelOrder: function (id) {
        let didCancel = false;

        // 1. Update in global/guest smartecom_orders storage
        try {
            let guestOrders = JSON.parse(localStorage.getItem('smartecom_orders') || '[]');
            const gIdx = guestOrders.findIndex(o => o.orderId === id || o.id === id);
            if (gIdx !== -1) {
                guestOrders[gIdx].status = 'Cancelled';
                localStorage.setItem('smartecom_orders', JSON.stringify(guestOrders));
                didCancel = true;
            }
        } catch(e) {}

        // 2. Also update in logged-in user's profile orders
        const user = this._getActiveUser();
        if (user && user.orders) {
            const idx = user.orders.findIndex(o => o.orderId === id || o.id === id);
            if (idx !== -1) {
                user.orders[idx].status = 'Cancelled';
                this._saveActiveUser(user);
                didCancel = true;
            }
        }

        return didCancel;
    },

    updateStatus: function (id, statusParam, timelineCount) {
        const user = this._getActiveUser();
        if (!user || !user.orders) return false;
        
        const idx = user.orders.findIndex(o => o.id === id || o.orderId === id);
        if (idx !== -1) {
            user.orders[idx].status = statusParam;
            if (user.orders[idx].timeline) {
                for (let i = 0; i < user.orders[idx].timeline.length; i++) {
                    user.orders[idx].timeline[i].completed = (i < timelineCount);
                }
            }
            this._saveActiveUser(user);
            return true;
        }
        return false;
    }
};

// Remove the global init that was causing demo orders to pop up
// window.OrderManager.init();
