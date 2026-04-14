// database/db.js
// Centralized Database Controller for Smart Ecom

window.EcomDB = {
    // Standard getters & setters
    getDb: function() {
        return JSON.parse(localStorage.getItem('usersDb')) || {};
    },
    saveDb: function(db) {
        localStorage.setItem('usersDb', JSON.stringify(db));
    },

    // Registration Logic
    registerUser: function(userData) {
        const db = this.getDb();
        const email = userData.email.trim().toLowerCase();
        
        if (db[email]) {
            return { success: false, message: "An account with this email or mobile number already exists." };
        }
        
        db[email] = {
            name: (userData.firstName + ' ' + userData.lastName).trim(),
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: email,
            mobile: userData.mobile || '',
            password: userData.password, 
            role: userData.role,         
            address: userData.address || '',
            primeStatus: null,
            savedCards: [],
            sellerProducts: [],
            cartItems: [],
            orders: [],
            salesOrders: []
        };
        
        this.saveDb(db);
        this.loginSession(email);
        return { success: true };
    },

    // Multi-Seller Order Routing
    routeOrderToSellers: function(order) {
        const db = this.getDb();
        const buyerEmail = localStorage.getItem('currentUserEmail');
        const buyerName = (buyerEmail && db[buyerEmail]) ? db[buyerEmail].name : 'Guest';

        // Group items by sellerEmail
        const salesBySeller = {};
        
        order.items.forEach(item => {
            // Priority: item.sellerEmail (new) > item.seller (legacy fallback)
            const sEmail = item.sellerEmail || item.seller; 
            if (!sEmail) return;

            if (!salesBySeller[sEmail]) {
                salesBySeller[sEmail] = {
                    orderId: order.orderId,
                    buyerName: buyerName,
                    buyerEmail: buyerEmail,
                    placedAt: order.placedAt,
                    status: 'Pending',
                    shippingAddress: order.address,
                    items: [],
                    totalForSeller: 0
                };
            }
            salesBySeller[sEmail].items.push(item);
            salesBySeller[sEmail].totalForSeller += (item.price * (item.qty || 1));
        });

        // Save each sale to the respective seller's DB
        Object.keys(salesBySeller).forEach(sEmail => {
            if (db[sEmail]) {
                if (!db[sEmail].salesOrders) db[sEmail].salesOrders = [];
                db[sEmail].salesOrders.unshift(salesBySeller[sEmail]);
            }
        });

        this.saveDb(db);
    },

    // Authentication Logic
    authenticate: function(email, password) {
        const db = this.getDb();
        const k = email.trim().toLowerCase();
        const user = db[k];
        
        if (!user) {
            return { success: false, message: "Account not found. Please Create an account." };
        }
        
        if (user.password !== password && user.password !== undefined) {
            return { success: false, message: "Incorrect password. Please try again." };
        }
        
        this.loginSession(k);
        return { success: true };
    },

    // Session Management
    loginSession: function(email) {
        localStorage.setItem('currentUserEmail', email);
        localStorage.setItem('isLoggedIn', 'true'); // Legacy flag support
    },
    logoutSession: function() {
        localStorage.removeItem('currentUserEmail');
        localStorage.setItem('isLoggedIn', 'false');
    },

    // Administrative & Export Logic
    getAllUsers: function() {
        const db = this.getDb();
        return Object.keys(db).map(email => ({
            ...db[email],
            email: email
        }));
    },

    getSystemStats: function() {
        const users = this.getAllUsers();
        let totalOrders = 0;
        let totalRevenue = 0;
        let sellerCount = 0;
        
        users.forEach(user => {
            if (user.role === 'seller' || user.role === 'both') sellerCount++;
            if (user.orders) {
                totalOrders += user.orders.length;
                user.orders.forEach(o => {
                    const price = parseFloat(o.price) || 0;
                    totalRevenue += price;
                });
            }
        });

        // Get global products count
        const products = JSON.parse(localStorage.getItem('smartecom_products') || '[]');

        return {
            totalUsers: users.length,
            totalSellers: sellerCount,
            totalOrders: totalOrders,
            totalRevenue: Math.round(totalRevenue),
            totalProducts: products.length
        };
    },

    exportToCSV: function(data, filename) {
        if (!data || !data.length) return;
        
        const headers = Object.keys(data[0]).join(',');
        const rows = data.map(obj => {
            return Object.values(obj).map(val => {
                let cell = val === null || val === undefined ? '' : String(val);
                cell = cell.replace(/"/g, '""'); // escape quotes
                if (cell.includes(',') || cell.includes('\n')) cell = `"${cell}"`;
                return cell;
            }).join(',');
        });
        
        const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows.join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", filename + ".csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};
