const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SecurityPolicy = sequelize.define('SecurityPolicy', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  organizationId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Organizations',
      key: 'id'
    }
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  category: {
    type: DataTypes.ENUM(
      'data_classification',
      'access_control',
      'data_retention',
      'encryption',
      'compliance',
      'monitoring'
    ),
    allowNull: false
  },
  severity: {
    type: DataTypes.ENUM('low', 'medium', 'high', 'critical'),
    defaultValue: 'medium'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  rules: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {}
  },
  actions: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      block: false,
      alert: true,
      log: true
    }
  },
  scope: {
    type: DataTypes.JSON,
    defaultValue: {
      sources: ['all'],
      users: ['all'],
      fileTypes: ['all']
    }
  },
  createdBy: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  lastModifiedBy: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id'
    }
  }
});

module.exports = SecurityPolicy;
