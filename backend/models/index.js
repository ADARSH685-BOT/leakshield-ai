const { sequelize } = require('../config/database');
const User = require('./User');
const Organization = require('./Organization');
const SecurityAlert = require('./SecurityAlert');
const ActivityLog = require('./ActivityLog');
const SecurityPolicy = require('./SecurityPolicy');

// Define associations
// Organization has many Users
Organization.hasMany(User, { 
  foreignKey: 'organizationId', 
  as: 'users' 
});
User.belongsTo(Organization, { 
  foreignKey: 'organizationId', 
  as: 'organization' 
});

// Organization has many SecurityAlerts
Organization.hasMany(SecurityAlert, { 
  foreignKey: 'organizationId', 
  as: 'securityAlerts' 
});
SecurityAlert.belongsTo(Organization, { 
  foreignKey: 'organizationId', 
  as: 'organization' 
});

// User has many SecurityAlerts
User.hasMany(SecurityAlert, { 
  foreignKey: 'userId', 
  as: 'securityAlerts' 
});
SecurityAlert.belongsTo(User, { 
  foreignKey: 'userId', 
  as: 'user' 
});

// User can resolve SecurityAlerts
SecurityAlert.belongsTo(User, { 
  foreignKey: 'resolvedBy', 
  as: 'resolver' 
});

// Organization has many ActivityLogs
Organization.hasMany(ActivityLog, { 
  foreignKey: 'organizationId', 
  as: 'activityLogs' 
});
ActivityLog.belongsTo(Organization, { 
  foreignKey: 'organizationId', 
  as: 'organization' 
});

// User has many ActivityLogs
User.hasMany(ActivityLog, { 
  foreignKey: 'userId', 
  as: 'activityLogs' 
});
ActivityLog.belongsTo(User, { 
  foreignKey: 'userId', 
  as: 'user' 
});

// Organization has many SecurityPolicies
Organization.hasMany(SecurityPolicy, { 
  foreignKey: 'organizationId', 
  as: 'securityPolicies' 
});
SecurityPolicy.belongsTo(Organization, { 
  foreignKey: 'organizationId', 
  as: 'organization' 
});

// User creates SecurityPolicies
User.hasMany(SecurityPolicy, { 
  foreignKey: 'createdBy', 
  as: 'createdPolicies' 
});
SecurityPolicy.belongsTo(User, { 
  foreignKey: 'createdBy', 
  as: 'creator' 
});

// User modifies SecurityPolicies
User.hasMany(SecurityPolicy, { 
  foreignKey: 'lastModifiedBy', 
  as: 'modifiedPolicies' 
});
SecurityPolicy.belongsTo(User, { 
  foreignKey: 'lastModifiedBy', 
  as: 'lastModifier' 
});

// Sync database
const syncDatabase = async (force = false) => {
  try {
    await sequelize.sync({ force });
    console.log('✅ Database synced successfully');
  } catch (error) {
    console.error('❌ Error syncing database:', error);
  }
};

module.exports = {
  sequelize,
  User,
  Organization,
  SecurityAlert,
  ActivityLog,
  SecurityPolicy,
  syncDatabase
};
