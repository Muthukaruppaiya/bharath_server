const Settings = require('../models/Settings');

// @desc    Get store settings
// @route   GET /api/settings
const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update store settings
// @route   PUT /api/settings
const updateSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = new Settings();

    const fields = ['storeName', 'billHeader', 'billFooter', 'taxPercentage', 'phone', 'email', 'address'];
    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        settings[field] = req.body[field];
      }
    });

    settings.lastUpdatedBy = req.user._id;
    settings.updatedAt = Date.now();

    await settings.save();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: 'Server Error during settings update' });
  }
};

// @desc    Get online store settings (public)
// @route   GET /api/settings/online
const getOnlineSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }
    res.json(settings.onlineStore || {});
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update online store settings
// @route   PUT /api/settings/online
const updateOnlineSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = new Settings();

    const onlineFields = [
      'isEnabled', 'storeTagline', 'announcementBanner', 'announcementEnabled',
      'freeDeliveryEnabled', 'minOrderAmount', 'deliveryInfo', 'returnPolicy',
      'contactPhone', 'contactEmail', 'whatsappNumber', 'instagramHandle', 'facebookPage'
    ];

    if (!settings.onlineStore) settings.onlineStore = {};

    onlineFields.forEach(field => {
      if (req.body[field] !== undefined) {
        settings.onlineStore[field] = req.body[field];
      }
    });

    settings.lastUpdatedBy = req.user._id;
    settings.updatedAt = Date.now();

    await settings.save();
    res.json(settings.onlineStore);
  } catch (err) {
    res.status(500).json({ message: 'Server Error during online settings update' });
  }
};

module.exports = { getSettings, updateSettings, getOnlineSettings, updateOnlineSettings };
