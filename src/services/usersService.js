const fs = require('fs');
const prisma = require('../../config/prisma');
const AppError = require('../utils/AppError');
const bcrypt = require('bcrypt');
const { uploadToS3, deleteFromS3 } = require('../services/s3Service');

//page and limit is query params for pagination, we will use them to get the users in pages, currently hardcoded from controller file, we can check.
const getUsers = async ({ page, limit, sortBy, order, search }) => {
  //consider limit is 5 records on one page, limits can differ based on our requirement - users?page=1 as limit is hardcoded to 5, then it will display
  //first 5 records on page 1 and at that skip is 0, once we make the change users?page=2, then it will display next 5 records on page 2 and at that 
  //time it will skip previous 5, and similary it will do for other page and for that we have this formula.
  //skip = (page -1) * limit which is if we are on page 3, skiap = (3-1) * 5 = 10, if we are on page 4, skip = (4-1) * 5 = 15, and it will skip those records
  //to display
  const skip = (page - 1) * limit;
  return prisma.user.findMany({
    orderBy: { [sortBy]: order }, //sorting and order by.
    //so when we use include it will return all the data, even the passowrd and we are not suppose to return passowrd, so to aviod that we can use 'select'
    //and with the help of select we will return only what we want to return to client
    select: {
      user_id: true,
      user_name: true,
      user_email: true,
      profile_image: true,
      user_role: true,
      stores: {
        select: {
          store_id: true,
          store_name: true,
          store_email: true,
          location: true,
        },
      },
      _count: {
        select: { stores: true },
      },
    },

    // include: {
    //   stores: true, // return store details.
    //   _count: { //return count of total store.
    //     select: { stores: true }
    //   }
    // },
    where: { //search functionality - we can search by user_name, we can add more fields if required.
      user_name: {
        contains: search,
        mode: 'insensitive'
      }
    },
    skip: skip, //use for pagination
    take: limit //use for pagination
  });
};

// const getUsersWithStores = async () => {
//   return prisma.user.findMany({
//     orderBy: { user_id: 'asc' },
//     include: {
//       stores: true,
//       _count: {
//         select: { stores: true },
//       },
//     },
//   });
// };

const getUserById = async (id, userId) => {
  const requestedUserId = Number(id);

  if (Number.isNaN(userId)) {
    throw new Error('Invalid user ID');
  }
  if (requestedUserId !== userId) {
    throw new AppError('Unauthorized access', 403);
  }

  return prisma.user.findUnique({
    // where: { user_id: userId },
    // include: {
    //   stores: true,
    //   _count: {
    //     select: { stores: true }
    //   }
    // },
    where: { user_id: requestedUserId },
    select: {
      user_id: true,
      user_name: true,
      user_email: true,
      profile_image: true,
      user_role: true,
      stores: {
        select: {
          store_id: true,
          store_name: true,
          store_email: true,
          location: true,
        },
      },
      _count: {
        select: { stores: true },
      },
    },
  });
};
//we are goiing to comment out createUser function because we will use registerUser  function from authService.js to create user and hash the
//password before saving it to the database. We will use bcrypt to hash the password.

// const createUser = async (userData) => {
//   const { user_name, user_email } = userData || {};

//   if (!user_name || !user_email) {
//     throw new Error('user_name and user_email are required');
//   }

//   return prisma.user.create({
//     data: {
//       user_name,
//       user_email,
//     },
//   });
// };


const updateUser = async (id, userData) => {
  const userId = Number(id);

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new AppError('Invalid user ID', 400);
  }

  return prisma.user.update({
    where: {
      user_id: userId,
    },
    data: {
      ...(userData.user_name !== undefined && {
        user_name: userData.user_name,
      }),
      ...(userData.user_email !== undefined && {
        user_email: userData.user_email,
      }),
    },
    select: {
      user_id: true,
      user_name: true,
      user_email: true,
      user_role: true,
      profile_image: true,
    },
  });
};

const updateMyProfileService = async (id, userData) => {
  const userId = Number(id);

  if (Number.isNaN(userId)) {
    throw new AppError('Invalid user ID', 400);
  }

  const { user_name, user_email } = userData;

  if (!user_name && !user_email) {
    throw new AppError('Please provide name or email to update', 400);
  }

  return prisma.user.update({
    where: { user_id: userId },
    data: {
      ...(user_name !== undefined && { user_name }),
      ...(user_email !== undefined && { user_email }),
    },
    select: {
      user_id: true,
      user_name: true,
      user_email: true,
      user_role: true,
      profile_image: true,
    },
  });
};

const deleteUser = async (id) => {
  const userId = Number(id);

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new AppError('Invalid user ID', 400);
  }

  return prisma.user.delete({
    where: {
      user_id: userId,
    },
    select: {
      user_id: true,
      user_name: true,
      user_email: true,
    },
  });
};

const changeMyPasswordService = async (userId, currentPassword, newPassword) => {
  const user = await prisma.user.findUnique({
    where: {
      user_id: Number(userId)
    }
  })
  if (!user) {
    throw new AppError('user not found', 404)
  }
  const isPasswordValid = await bcrypt.compare(currentPassword, user.password)

  if (!isPasswordValid) {
    throw new AppError('current password is invalid', 400)
  }
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  /*
  use of tokenVersion?
  What happens now?
  1. User logs in → JWT contains tokenVersion: 0.
  2. User changes password → database increments it to 1.
  3. The old JWT still contains 0.
  4. Middleware compares 0 with 1 and rejects the old token with 401.
  5. User must log in again and receives a new JWT containing 1.
  */

  return prisma.user.update({
    where: {
      user_id: user.user_id,
    },
    data: {
      password: hashedPassword,
      tokenVersion: {
        increment: 1, // Increment tokenVersion by 1 to invalidate old JWTs
      },
    },
    select: {
      user_id: true,
      user_name: true,
      user_email: true,
    },
  });

}

const uploadProfileImage = async (id, file) => {
  const userId = Number(id);

  if (Number.isNaN(userId)) {
    throw new Error('Invalid user ID');
  }

  const existingUser = await prisma.user.findUnique({
    where: {
      user_id: userId
    }
  });

  if (!existingUser) {
    throw new Error('User not found');
  }

  // Keep the old S3 object key
  const oldImageKey = existingUser.profile_image;
  // Upload image to S3
  const imageKey = await uploadToS3(file);
  // console.log('imageKey', imageKey);

  // Save S3 object key in database
  const updatedUser = await prisma.user.update({
    where: {
      user_id: userId
    },
    data: {
      profile_image: imageKey
    },
    select: {
      user_id: true,
      user_name: true,
      user_email: true,
      user_role: true,
      profile_image: true,
    },
  });
  // Delete old image after successful database update
  if (oldImageKey) {
    await deleteFromS3(oldImageKey);
  }
  return updatedUser;
};

const createUserWithStore = async () => {
  return prisma.$transaction(async (tx) => {

    const user = await tx.user.create({
      data: {
        user_name: 'Manish_pan',
        user_email: 'manishpandey1@test.com',
        password: 'hashedPassword'
      }
    });

    const store = await tx.store.create({
      data: {
        store_name: 'Tech Help',
        userId: user.user_id,
      }
    });

    return { user, store };
  });
};
//this short code of createUserWithStore function
// const user = await prisma.user.create({
//   data: {
//     user_name: 'Nested User',
//     user_email: `nested-${Date.now()}@test.com`,
//     password: 'hashedPassword',

//     stores: {
//       create: {
//         store_name: 'Nested Store'
//       }
//     }
//   },

//   include: {
//     stores: true
//   }
// });

module.exports = { getUsers, getUserById, updateUser, deleteUser, uploadProfileImage, createUserWithStore, updateMyProfileService, changeMyPasswordService };