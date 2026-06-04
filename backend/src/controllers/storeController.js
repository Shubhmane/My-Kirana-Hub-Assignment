const { Op, fn, col, literal } = require('sequelize');
const { Store, Rating, User } = require('../models');
const sequelize = require('../config/database');

const getStores = async (req, res) => {
  try {
    const { name, address, sortBy = 'name', order = 'ASC' } = req.query;
    const userId = req.user.id;

    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };

    const validSortFields = ['name', 'address', 'createdAt'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const stores = await Store.findAll({
      where,
      include: [
        {
          model: Rating,
          as: 'ratings',
          attributes: [],
        },
      ],
      attributes: {
        include: [[fn('AVG', col('ratings.rating')), 'averageRating']],
      },
      group: ['Store.id'],
      order: [[sortField, sortOrder]],
    });

    // Get user's own ratings separately
    const userRatings = await Rating.findAll({
      where: { user_id: userId },
      attributes: ['store_id', 'rating', 'id'],
    });

    const userRatingMap = {};
    userRatings.forEach((r) => {
      userRatingMap[r.store_id] = { rating: r.rating, id: r.id };
    });

    const formattedStores = stores.map((store) => ({
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      averageRating: store.dataValues.averageRating
        ? parseFloat(parseFloat(store.dataValues.averageRating).toFixed(2))
        : null,
      userRating: userRatingMap[store.id] || null,
    }));

    res.json({ stores: formattedStores });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ message: 'Failed to fetch stores.' });
  }
};

const submitRating = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    const store = await Store.findByPk(storeId);
    if (!store) {
      return res.status(404).json({ message: 'Store not found.' });
    }

    const existingRating = await Rating.findOne({
      where: { user_id: userId, store_id: storeId },
    });

    if (existingRating) {
      return res.status(400).json({ message: 'You have already rated this store. Please update your existing rating.' });
    }

    const newRating = await Rating.create({
      user_id: userId,
      store_id: storeId,
      rating,
    });

    res.status(201).json({ message: 'Rating submitted successfully.', rating: newRating });
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({ message: 'Failed to submit rating.' });
  }
};

const updateRating = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    const existingRating = await Rating.findOne({
      where: { user_id: userId, store_id: storeId },
    });

    if (!existingRating) {
      return res.status(404).json({ message: 'No existing rating found. Please submit a new rating.' });
    }

    existingRating.rating = rating;
    await existingRating.save();

    res.json({ message: 'Rating updated successfully.', rating: existingRating });
  } catch (error) {
    console.error('Update rating error:', error);
    res.status(500).json({ message: 'Failed to update rating.' });
  }
};

module.exports = { getStores, submitRating, updateRating };
