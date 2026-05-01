const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Organization = sequelize.define('Organization', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: [2, 100]
    }
  },
  domain: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      isUrl: false // Just domain name, not full URL
    }
  },
  plan: {
    type: DataTypes.ENUM('free', 'starter', 'premium', 'enterprise'),
    defaultValue: 'free'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  settings: {
    type: DataTypes.JSON,
    defaultValue: {
      dataRetentionDays: 90,
      alertThreshold: 'medium',
      complianceMode: [],
      integrations: []
    }
  },
  licenseCount: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  usedLicenses: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  subscriptionExpiry: {
    type: DataTypes.DATE,
    allowNull: true
  }
});

module.exports = Organization;
