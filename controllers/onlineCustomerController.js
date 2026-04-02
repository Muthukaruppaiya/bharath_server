const OnlineCustomer = require('../models/OnlineCustomer');

// @desc    Check if customer exists by phone
// @route   GET /api/online-customers/lookup/:phone
exports.lookupCustomer = async (req, res) => {
    try {
        const customer = await OnlineCustomer.findOne({ phone: req.params.phone });
        if (customer) {
            return res.json({ found: true, customer });
        }
        return res.json({ found: false });
    } catch (err) {
        res.status(500).json({ message: 'Server error looking up customer' });
    }
};

// @desc    Create or update online customer
// @route   POST /api/online-customers
exports.saveCustomer = async (req, res) => {
    try {
        const { phone, name, address, pincode, city, state, email } = req.body;
        if (!phone || !name) return res.status(400).json({ message: 'Phone and Name required' });
        
        let customer = await OnlineCustomer.findOne({ phone });
        if (customer) {
            customer.name = name;
            customer.email = email || customer.email;
            customer.address = address || customer.address;
            customer.pincode = pincode || customer.pincode;
            customer.city = city || customer.city;
            customer.state = state || customer.state;
            await customer.save();
            res.status(200).json(customer);
        } else {
            // New customers should use the /api/online-auth/register route
            res.status(404).json({ message: 'Customer profile not found' });
        }
    } catch (err) {
        console.error('CRITICAL: Error in saveCustomer:', err);
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: 'Validation Error', errors: err.errors });
        }
        res.status(500).json({ message: 'Server error saving customer profile', detail: err.message });
    }
};
