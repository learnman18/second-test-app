const prisma = require('../../config/prisma');

const getStoreService = async (userId, page = 1, limit = 5) => {
  const skip = (page - 1) * limit;

  const where = {
    userId: Number(userId),
  };
  const stores = await prisma.store.findMany({
    where,
    skip,
    take: limit,
    select: {
      store_id: true,
      store_name: true,
      store_email: true,
      location: true,
      user: {
        select: {
          user_id: true,
          user_name: true,
          user_email: true,
        },
      },
    },
  });

  const total = await prisma.store.count({ where });

  /*

  so here we are using Promise.all to run both the findMany and count queries in parallel, which can improve performance. The result is destructured into stores and total variables.
  see in below code we have two prisma queries one is prisma.store.findMany and other is prisma.store.count({ where }) so it runs both the queries at the same time
  and when both queries passes it retuns the data note: (Promise.all() returns an array containing the results in the same order as the promises were provided.)
  for example we can see const [stores, total], stores value contains first query response prisma.store.findMany and total returns prisma.store.count({ where }),
  so we are just destructing it here.
  
  const [stores, total] = await Promise.all([
    prisma.store.findMany({
      where,
      skip,
      take: limit,
      select: {
        store_id: true,
        store_name: true,
        store_email: true,
        location: true,
        user: {
          select: {
            user_id: true,
            user_name: true,
            user_email: true,
          },
        },
      },
    }),

    prisma.store.count({ where }),
  ]);
  */
  return {
    data: stores,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getStoreByIdService = async (id) => {
  const storeId = Number(id);

  if (Number.isNaN(storeId)) {
    throw new Error('Invalid store ID');
  }

  return prisma.store.findUnique({
    where: { store_id: storeId },
    select: {
      store_id: true,
      store_name: true,
      store_email: true,
      location: true,
      user: {
        select: {
          user_id: true,
          user_name: true,
          user_email: true,
        }
      }
    },
  });
};

const createStoreService = async (storeData, userId) => {
  const { store_name, store_email, location } = storeData || {};

  const authenticatedUserId = Number(userId);

  if (!store_name?.trim()) {
    throw new Error('store_name is required');
  }

  if (!Number.isInteger(authenticatedUserId) || authenticatedUserId <= 0) {
    throw new Error('Invalid user ID');
  }

  return prisma.store.create({
    data: {
      store_name: store_name.trim(),
      store_email: store_email?.trim() || null,
      location: location?.trim() || null,
      userId: authenticatedUserId,
    },
  });
};

//we have added the check if the store does not belong to logged in user, the user can't delete it.
//user.userId should be same as store.userId
const updateStoreService = async (id, storeData, userId) => {
  const storeId = Number(id);

  if (Number.isNaN(storeId)) {
    throw new Error('Invalid store ID');
  }

  const store = await prisma.store.findUnique({
    where: { store_id: storeId },
  });

  if (!store) {
    throw new Error('Store not found');
  }

  if (store.userId !== userId) {
    throw new Error('You do not own this store');
  }

  return prisma.store.update({
    where: { store_id: storeId },
    data: storeData,
  });
};

const deleteStoreService = async (id) => {
  const storeId = Number(id);

  if (Number.isNaN(storeId)) {
    throw new Error('Invalid store ID');
  }

  return prisma.store.delete({
    where: { store_id: storeId },
  });
};

module.exports = {
  getStoreService,
  getStoreByIdService,
  createStoreService,
  updateStoreService,
  deleteStoreService
};