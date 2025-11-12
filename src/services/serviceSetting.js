import { prisma } from '../database/prisma.js';

export default {
  async getAllSettings() {
    const settings = await prisma.setting.findMany();

    return settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {});
  },

  async getPublicSettings() {
    const publicKeys = [
      'store_name',
      'store_phone',
      'store_address',

      'delivery_fee',
      'free_delivery_minimum',
      'min_order_value',
      'max_delivery_distance',
      'allow_pickup',

      'monday_open',
      'monday_close',
      'monday_closed',
      'tuesday_open',
      'tuesday_close',
      'tuesday_closed',
      'wednesday_open',
      'wednesday_close',
      'wednesday_closed',
      'thursday_open',
      'thursday_close',
      'thursday_closed',
      'friday_open',
      'friday_close',
      'friday_closed',
      'saturday_open',
      'saturday_close',
      'saturday_closed',
      'sunday_open',
      'sunday_close',
      'sunday_closed',
    ];

    const settings = await prisma.setting.findMany({
      where: {
        key: {
          in: publicKeys,
        },
      },
    });

    const publicSettings = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {});

    const now = new Date();
    const currentDay = now.getDay();
    const currentTime = now.getHours() * 100 + now.getMinutes();

    const dayNames = [
      'sunday',
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
    ];
    const dayName = dayNames[currentDay];

    const isClosed = publicSettings[`${dayName}_closed`] === 'true';
    const openTime = publicSettings[`${dayName}_open`];
    const closeTime = publicSettings[`${dayName}_close`];

    let storeStatus = 'open';

    if (isClosed) {
      storeStatus = 'closed';
    } else if (openTime && closeTime) {
      const openTimeNum = parseInt(openTime.replace(':', ''));
      const closeTimeNum = parseInt(closeTime.replace(':', ''));

      if (currentTime < openTimeNum || currentTime > closeTimeNum) {
        storeStatus = 'closed';
      }
    }

    publicSettings.store_status = storeStatus;

    return publicSettings;
  },

  async updateSettings(settingsData) {
    const promises = Object.entries(settingsData).map(([key, value]) => {
      return prisma.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
    });

    await prisma.$transaction(promises);

    return this.getAllSettings();
  },
};
