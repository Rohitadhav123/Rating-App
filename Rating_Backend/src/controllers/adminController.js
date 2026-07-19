import prisma from '../prisma.js';
import bcrypt from 'bcrypt';

const getPaginationAndSorting = (req) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;
  const sortBy = req.query.sortBy || 'createdAt';
  const sortOrder = req.query.sortOrder === 'asc' ? 'asc' : 'desc';
  return { skip, take: limit, orderBy: { [sortBy]: sortOrder } };
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const [totalNormalUsers, totalStoreOwners, totalAdmins, totalStores, totalRatings] = await Promise.all([
      prisma.user.count({ where: { role: 'NORMAL' } }),
      prisma.user.count({ where: { role: 'STORE_OWNER' } }),
      prisma.user.count({ where: { role: 'ADMIN' } }),
      prisma.store.count(),
      prisma.rating.count()
    ]);
    res.json({ 
      totalNormalUsers, 
      totalStoreOwners, 
      totalAdmins, 
      totalStores, 
      totalRatings 
    });
  } catch (error) { next(error); }
};

export const getUsers = async (req, res, next) => {
  try {
    const { skip, take, orderBy } = getPaginationAndSorting(req);
    const { name, email, address, role } = req.query;
    
    const where = {};
    if (name) where.name = { contains: name, mode: 'insensitive' };
    if (email) where.email = { contains: email, mode: 'insensitive' };
    if (address) where.address = { contains: address, mode: 'insensitive' };
    if (role) where.role = role;

    const users = await prisma.user.findMany({
      where, skip, take, orderBy,
      include: {
        stores: {
          select: {
            id: true,
            name: true,
            ratings: { select: { rating: true } }
          }
        }
      }
    });
    
    const safeUsers = users.map(({ password, ...user }) => {
      const storesWithRating = (user.stores || []).map(store => {
        const avg = store.ratings.length > 0
          ? store.ratings.reduce((acc, r) => acc + r.rating, 0) / store.ratings.length
          : 0;
        return { id: store.id, name: store.name, averageRating: avg };
      });
      return { ...user, stores: storesWithRating };
    });

    const total = await prisma.user.count({ where });
    
    res.json({ data: safeUsers, total });
  } catch (error) { next(error); }
};

export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, address, role } = req.body;


    const userExists = await prisma.user.findUnique({
      where: { email }
    });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, address, role }
    });
    const { password: _, ...safeUser } = user;
    res.status(201).json(safeUser);
  } catch (error) { next(error); }
};

export const getStores = async (req, res, next) => {
  try {
    const { skip, take, orderBy } = getPaginationAndSorting(req);
    const { name, email, address } = req.query;
    
    const where = {};
    if (name) where.name = { contains: name, mode: 'insensitive' };
    if (email) where.email = { contains: email, mode: 'insensitive' };
    if (address) where.address = { contains: address, mode: 'insensitive' };

    const stores = await prisma.store.findMany({
      where, skip, take, orderBy,
      include: { owner: { select: { id: true, name: true, email: true } }, ratings: true }
    });

    const total = await prisma.store.count({ where });
    
    
    const storesWithRating = stores.map(store => {
      const avg = store.ratings.length > 0 
        ? store.ratings.reduce((acc, r) => acc + r.rating, 0) / store.ratings.length 
        : 0;
      return { ...store, averageRating: avg };
    });

    res.json({ data: storesWithRating, total });
  } catch (error) { next(error); }
};

export const createStore = async (req, res, next) => {
  try {
    const { name, email, address, ownerId } = req.body;

  
    const storeExists = await prisma.store.findUnique({
      where: { email }
    });
    if (storeExists) {
      return res.status(400).json({ message: 'Store already exists with this email' });
    }

    const store = await prisma.store.create({
      data: { name, email, address, ownerId }
    });
    res.status(201).json(store);
  } catch (error) { next(error); }
};
