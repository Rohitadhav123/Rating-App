import prisma from '../prisma.js';
import bcrypt from 'bcrypt';


export const updatePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.id;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    
    if (!isMatch) return res.status(401).json({ message: 'Invalid old password' });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword }
    });

    res.json({ message: 'Password updated successfully' });
  } catch (error) { next(error); }
};


export const fetchStoresForNormalUser = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { name, address, sortBy, sortOrder } = req.query;

    const where = {};
    if (name) where.name = { contains: name, mode: 'insensitive' };
    if (address) where.address = { contains: address, mode: 'insensitive' };

    const stores = await prisma.store.findMany({
      where,
      include: {
        ratings: true, 
      }
    });

    const formattedStores = stores.map(store => {
      const avg = store.ratings.length > 0 
        ? store.ratings.reduce((acc, r) => acc + r.rating, 0) / store.ratings.length 
        : 0;
        
      const userRatingObj = store.ratings.find(r => r.userId === userId);
      
      return {
        id: store.id,
        name: store.name,
        address: store.address,
        averageRating: avg,
        myRating: userRatingObj ? userRatingObj.rating : null
      };
    });

    // Handle manual sorting for averageRating if requested
    if (sortBy === 'averageRating') {
      formattedStores.sort((a, b) => sortOrder === 'asc' ? a.averageRating - b.averageRating : b.averageRating - a.averageRating);
    }

    res.json({ data: formattedStores });
  } catch (error) { next(error); }
};

// Normal User: Submit or Update Rating
export const submitRating = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { storeId, rating } = req.body; // rating should be 1-5

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Upsert rating (create if doesn't exist, update if it does)
    const savedRating = await prisma.rating.upsert({
      where: {
        userId_storeId: { userId, storeId }
      },
      update: { rating },
      create: { userId, storeId, rating }
    });

    res.json({ message: 'Rating submitted successfully', rating: savedRating });
  } catch (error) { next(error); }
};
