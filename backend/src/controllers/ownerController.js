const { fn, col } = require('sequelize');
const { Store, Rating, User } = require('../models');

const getOwnerDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const store = await Store.findOne({
      where: { owner_id: ownerId },
      include: [
        {
          model: Rating,
          as: 'ratings',
          attributes: [],
        },
      ],
      attributes: {
        include: [[fn('AVG', col('ratings.rating')), 'averageRating'],
                  [fn('COUNT', col('ratings.id')), 'totalRatings']],
      },
      group: ['Store.id'],
    });

    if (!store) {
      return res.status(404).json({ message: 'No store found for your account.' });
    }

    const ratingsWithUsers = await Rating.findAll({
      where: { store_id: store.id },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating: store.dataValues.averageRating
          ? parseFloat(parseFloat(store.dataValues.averageRating).toFixed(2))
          : null,
        totalRatings: parseInt(store.dataValues.totalRatings) || 0,
      },
      ratings: ratingsWithUsers,
    });
  } catch (error) {
    console.error('Owner dashboard error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard data.' });
  }
};

module.exports = { getOwnerDashboard };
