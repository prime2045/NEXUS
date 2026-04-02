const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 20
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  level: {
    type: Number,
    default: 1
  },
  xp: {
    type: Number,
    default: 0
  },
  coins: {
    type: Number,
    default: 500
  },
  gems: {
    type: Number,
    default: 50
  },
  rides: {
    type: Number,
    default: 0
  },
  zonesUnlocked: {
    type: Number,
    default: 1
  },
  
  // КАСТОМИЗАЦИЯ ПРОФИЛЯ
  profile: {
    avatar: {
      type: String,
      default: '🚗'
    },
    avatarFrame: {
      type: String,
      default: 'default'
    },
    title: {
      type: String,
      default: 'Новичок'
    },
    background: {
      type: String,
      default: 'default'
    },
    badge: {
      type: String,
      default: null
    },
    bio: {
      type: String,
      maxlength: 150,
      default: ''
    },
    socialLinks: {
      telegram: String,
      discord: String,
      instagram: String
    },
    favoriteCar: {
      type: String,
      default: 'Стандарт'
    },
    joinDate: {
      type: Date,
      default: Date.now
    }
  },
  
  // КОСМЕТИЧЕСКИЕ ПРЕДМЕТЫ
  cosmetics: {
    // Аватары (машины)
    ownedAvatars: [{
      id: String,
      name: String,
      icon: String,
      rarity: String,
      acquiredAt: Date
    }],
    // Рамки аватара
    ownedFrames: [{
      id: String,
      name: String,
      style: String,
      rarity: String,
      acquiredAt: Date
    }],
    // Титулы
    ownedTitles: [{
      id: String,
      name: String,
      text: String,
      rarity: String,
      acquiredAt: Date
    }],
    // Фоны профиля
    ownedBackgrounds: [{
      id: String,
      name: String,
      gradient: String,
      rarity: String,
      acquiredAt: Date
    }],
    // Эффекты
    ownedEffects: [{
      id: String,
      name: String,
      animation: String,
      rarity: String,
      acquiredAt: Date
    }],
    // Наклейки на машину
    ownedStickers: [{
      id: String,
      name: String,
      icon: String,
      rarity: String,
      acquiredAt: Date
    }],
    // Цвета машины
    ownedColors: [{
      id: String,
      name: String,
      color: String,
      rarity: String,
      acquiredAt: Date
    }]
  },
  
  // ЭКИПИРОВАННЫЕ ПРЕДМЕТЫ
  equipped: {
    avatar: { type: String, default: 'default_car' },
    frame: { type: String, default: 'default' },
    title: { type: String, default: 'default' },
    background: { type: String, default: 'default' },
    effect: { type: String, default: null },
    sticker: { type: String, default: null },
    color: { type: String, default: 'default' }
  },
  
  // СТАТИСТИКА ДЛЯ ТИТУЛОВ
  stats: {
    totalDistance: { type: Number, default: 0 },
    perfectRides: { type: Number, default: 0 },
    nightRides: { type: Number, default: 0 },
    friendsInvited: { type: Number, default: 0 },
    achievementsCompleted: { type: Number, default: 0 },
    orbsCollected: { type: Number, default: 0 }  // <-- добавить эту строку
  },
  
  // МОДЕРАЦИЯ
  moderation: {
    isBanned: { type: Boolean, default: false },
    banReason: String,
    banExpires: Date,
    warningCount: { type: Number, default: 0 },
    warnings: [{
      reason: String,
      date: Date,
      moderator: String
    }],
    reportCount: { type: Number, default: 0 },
    reports: [{
      reason: String,
      date: Date,
      reportedBy: String
    }]
  },
  
  achievements: {
    type: Map,
    of: Boolean,
    default: {
      "Ночной гонщик": false,
      "Кофейный мастер": false,
      "100 поездок": false,
      "Первооткрыватель": false,
      "Легенда города": false
    }
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: {
    type: Date,
    default: Date.now
  }
});

UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Метод для добавления косметического предмета
UserSchema.methods.addCosmetic = function(category, item) {
  const categoryMap = {
    'avatar': 'ownedAvatars',
    'frame': 'ownedFrames',
    'title': 'ownedTitles',
    'background': 'ownedBackgrounds',
    'effect': 'ownedEffects',
    'sticker': 'ownedStickers',
    'color': 'ownedColors'
  };
  
  const collection = categoryMap[category];
  if (!collection) return false;
  
  const exists = this.cosmetics[collection].some(i => i.id === item.id);
  if (!exists) {
    this.cosmetics[collection].push({
      ...item,
      acquiredAt: new Date()
    });
    return true;
  }
  return false;
};

// Метод для экипировки предмета
UserSchema.methods.equipItem = function(category, itemId) {
  const categoryMap = {
    'avatar': 'ownedAvatars',
    'frame': 'ownedFrames',
    'title': 'ownedTitles',
    'background': 'ownedBackgrounds',
    'effect': 'ownedEffects',
    'sticker': 'ownedStickers',
    'color': 'ownedColors'
  };
  
  const collection = categoryMap[category];
  if (!collection) return false;
  
  const owns = this.cosmetics[collection].some(i => i.id === itemId);
  if (owns || itemId === 'default') {
    this.equipped[category] = itemId;
    return true;
  }
  return false;
};

module.exports = mongoose.model('User', UserSchema);