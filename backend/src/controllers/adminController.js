const { Op, fn, col } = require('sequelize');
const { User, Store, Rating } = require('../models');

const getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      User.count({ where: { role: { [Op.ne]: 'admin' } } }),
      Store.count(),
      Rating.count(),
    ]);

    res.json({ totalUsers, totalStores, totalRatings });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard statistics.' });
  }
};

const getUsers = async (req, res) => {
  try {
    const { name, email, address, role, sortBy = 'name', order = 'ASC' } = req.query;

    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (email) where.email = { [Op.like]: `%${email}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };
    if (role) where.role = role;

    const validSortFields = ['name', 'email', 'address', 'role', 'createdAt'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
    const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const users = await User.findAll({
      where,
      attributes: { exclude: ['password'] },
      order: [[sortField, sortOrder]],
    });

    res.json({ users });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Failed to fetch users.' });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    let averageRating = null;
    if (user.role === 'store_owner') {
      const store = await Store.findOne({
        where: { owner_id: user.id },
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
      });

      if (store) {
        averageRating = store.dataValues.averageRating
          ? parseFloat(parseFloat(store.dataValues.averageRating).toFixed(2))
          : null;
      }
    }

    res.json({ user, averageRating });
  } catch (error) {
    console.error('Get user by id error:', error);
    res.status(500).json({ message: 'Failed to fetch user details.' });
  }
};

const createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    const allowedRoles = ['admin', 'user', 'store_owner'];
    const userRole = allowedRoles.includes(role) ? role : 'user';

    const user = await User.create({ name, email, password, address, role: userRole });

    res.status(201).json({
      message: 'User created successfully.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        address: user.address,
      },
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Failed to create user.' });
  }
};

const getStores = async (req, res) => {
  try {
    const { name, email, address, sortBy = 'name', order = 'ASC' } = req.query;

    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (email) where.email = { [Op.like]: `%${email}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };

    const validSortFields = ['name', 'email', 'address', 'createdAt'];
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
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email'],
        },
      ],
      attributes: {
        include: [[fn('AVG', col('ratings.rating')), 'averageRating']],
      },
      group: ['Store.id', 'owner.id'],
      order: [[sortField, sortOrder]],
    });

    const formattedStores = stores.map((store) => ({
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      owner: store.owner,
      averageRating: store.dataValues.averageRating
        ? parseFloat(parseFloat(store.dataValues.averageRating).toFixed(2))
        : null,
    }));

    res.json({ stores: formattedStores });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ message: 'Failed to fetch stores.' });
  }
};

const createStore = async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    const existingStore = await Store.findOne({ where: { email } });
    if (existingStore) {
      return res.status(400).json({ message: 'A store with this email already exists.' });
    }

    if (owner_id) {
      const owner = await User.findByPk(owner_id);
      if (!owner || owner.role !== 'store_owner') {
        return res.status(400).json({ message: 'Invalid store owner selected.' });
      }
    }

    const store = await Store.create({ name, email, address, owner_id: owner_id || null });

    res.status(201).json({ message: 'Store created successfully.', store });
  } catch (error) {
    console.error('Create store error:', error);
    res.status(500).json({ message: 'Failed to create store.' });
  }
};

module.exports = { getDashboardStats, getUsers, getUserById, createUser, getStores, createStore };
