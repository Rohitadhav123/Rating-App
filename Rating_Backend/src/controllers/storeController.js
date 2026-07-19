import prisma from '../prisma.js';

export const getStoreStats = async (req, res, next) => {
  try {
    const ownerId = req.user.id; 

    
    const store = await prisma.store.findFirst({
      where: { ownerId },
      include: {
        ratings: {
          include: {
            user: { select: { id: true, name: true, email: true } } 
          }
        }
      }
    });

    if (!store) {
      return res.status(404).json({ message: 'Store not found for this owner' });
    }

  
    const averageRating = store.ratings.length > 0
      ? store.ratings.reduce((acc, r) => acc + r.rating, 0) / store.ratings.length
      : 0;

    res.json({
      store: {
        id: store.id,
        name: store.name,
        averageRating,
        totalRatings: store.ratings.length
      },
      ratings: store.ratings.map(r => ({
        rating: r.rating,
        user: r.user,
        submittedAt: r.createdAt
      }))
    });
  } catch (error) { next(error); }
};
