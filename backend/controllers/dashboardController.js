const { Op } = require('sequelize');
const { User, SecurityAlert, ActivityLog, SecurityPolicy } = require('../models');
const moment = require('moment');

/**
 * Get dashboard overview with security metrics
 */
const getDashboardOverview = async (req, res) => {
  try {
    const organizationId = req.organizationId;
    const timeRange = req.query.range || '7d'; // 7d, 30d, 90d
    
    // Calculate date range
    let startDate;
    switch (timeRange) {
      case '30d':
        startDate = moment().subtract(30, 'days').toDate();
        break;
      case '90d':
        startDate = moment().subtract(90, 'days').toDate();
        break;
      default:
        startDate = moment().subtract(7, 'days').toDate();
    }

    // Get security metrics
    const [
      totalAlerts,
      criticalAlerts,
      resolvedAlerts,
      activeUsers,
      blockedAttempts,
      monitoredFiles,
      activePolicies
    ] = await Promise.all([
      // Total security alerts
      SecurityAlert.count({
        where: { 
          organizationId,
          createdAt: { [Op.gte]: startDate }
        }
      }),

      // Critical alerts
      SecurityAlert.count({
        where: { 
          organizationId,
          severity: 'critical',
          status: { [Op.ne]: 'resolved' }
        }
      }),

      // Resolved alerts
      SecurityAlert.count({
        where: { 
          organizationId,
          status: 'resolved',
          createdAt: { [Op.gte]: startDate }
        }
      }),

      // Active users (logged in within last 30 days)
      User.count({
        where: { 
          organizationId,
          isActive: true,
          lastLogin: { [Op.gte]: moment().subtract(30, 'days').toDate() }
        }
      }),

      // Blocked attempts (alerts that were blocked)
      SecurityAlert.count({
        where: { 
          organizationId,
          blockedAt: { [Op.ne]: null },
          createdAt: { [Op.gte]: startDate }
        }
      }),

      // Mock monitored files count
      Promise.resolve(Math.floor(Math.random() * 10000) + 5000),

      // Active policies
      SecurityPolicy.count({
        where: { 
          organizationId,
          isActive: true
        }
      })
    ]);

    // Calculate protection rate
    const protectionRate = totalAlerts > 0 ? 
      Math.round((blockedAttempts / totalAlerts) * 100) : 100;

    // Get recent alerts
    const recentAlerts = await SecurityAlert.findAll({
      where: { organizationId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['firstName', 'lastName', 'email']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    // Get alert trends (last 7 days)
    const alertTrends = await SecurityAlert.findAll({
      where: {
        organizationId,
        createdAt: { [Op.gte]: moment().subtract(7, 'days').toDate() }
      },
      attributes: [
        [req.models.sequelize.fn('DATE', req.models.sequelize.col('createdAt')), 'date'],
        [req.models.sequelize.fn('COUNT', '*'), 'count']
      ],
      group: [req.models.sequelize.fn('DATE', req.models.sequelize.col('createdAt'))],
      order: [[req.models.sequelize.fn('DATE', req.models.sequelize.col('createdAt')), 'ASC']]
    });

    // Get alert severity breakdown
    const alertsByType = await SecurityAlert.findAll({
      where: { 
        organizationId,
        createdAt: { [Op.gte]: startDate }
      },
      attributes: [
        'type',
        [req.models.sequelize.fn('COUNT', '*'), 'count']
      ],
      group: ['type']
    });

    res.json({
      success: true,
      data: {
        metrics: {
          protectionRate,
          totalAlerts,
          criticalAlerts,
          resolvedAlerts,
          activeUsers,
          blockedAttempts,
          monitoredFiles,
          activePolicies
        },
        recentAlerts: recentAlerts.slice(0, 5), // Top 5 for dashboard
        trends: {
          timeRange,
          alertTrends,
          alertsByType
        },
        systemStatus: {
          monitoring: 'operational',
          aiEngine: 'operational',
          compliance: 'operational',
          lastUpdate: new Date()
        }
      }
    });
  } catch (error) {
    console.error('Dashboard overview error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard data'
    });
  }
};

/**
 * Get security alerts with filtering and pagination
 */
const getSecurityAlerts = async (req, res) => {
  try {
    const organizationId = req.organizationId;
    const {
      page = 1,
      limit = 20,
      status,
      severity,
      type,
      search
    } = req.query;

    // Build where clause
    const whereClause = { organizationId };

    if (status) whereClause.status = status;
    if (severity) whereClause.severity = severity;
    if (type) whereClause.type = type;
    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    // Get paginated results
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { rows: alerts, count: total } = await SecurityAlert.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['firstName', 'lastName', 'email']
        },
        {
          model: User,
          as: 'resolver',
          attributes: ['firstName', 'lastName', 'email']
        }
      ],
      order: [['createdAt', 'DESC']],
      offset,
      limit: parseInt(limit)
    });

    res.json({
      success: true,
      data: {
        alerts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Get security alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch security alerts'
    });
  }
};

/**
 * Get activity logs
 */
const getActivityLogs = async (req, res) => {
  try {
    const organizationId = req.organizationId;
    const {
      page = 1,
      limit = 50,
      action,
      resource,
      userId,
      startDate,
      endDate
    } = req.query;

    // Build where clause
    const whereClause = { organizationId };

    if (action) whereClause.action = action;
    if (resource) whereClause.resource = resource;
    if (userId) whereClause.userId = userId;
    
    if (startDate || endDate) {
      whereClause.createdAt = {};
      if (startDate) whereClause.createdAt[Op.gte] = new Date(startDate);
      if (endDate) whereClause.createdAt[Op.lte] = new Date(endDate);
    }

    // Get paginated results
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { rows: logs, count: total } = await ActivityLog.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['firstName', 'lastName', 'email']
        }
      ],
      order: [['createdAt', 'DESC']],
      offset,
      limit: parseInt(limit)
    });

    res.json({
      success: true,
      data: {
        logs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit))
        }
      }
    });
  } catch (error) {
    console.error('Get activity logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch activity logs'
    });
  }
};

/**
 * Get real-time statistics
 */
const getRealTimeStats = async (req, res) => {
  try {
    const organizationId = req.organizationId;
    const last24Hours = moment().subtract(24, 'hours').toDate();

    // Get real-time metrics
    const [
      alertsLast24h,
      blockedLast24h,
      activeUsersNow,
      systemLoad
    ] = await Promise.all([
      SecurityAlert.count({
        where: { 
          organizationId,
          createdAt: { [Op.gte]: last24Hours }
        }
      }),

      SecurityAlert.count({
        where: { 
          organizationId,
          blockedAt: { [Op.gte]: last24Hours }
        }
      }),

      User.count({
        where: { 
          organizationId,
          isActive: true,
          lastLogin: { [Op.gte]: moment().subtract(30, 'minutes').toDate() }
        }
      }),

      // Mock system load
      Promise.resolve({
        cpu: Math.floor(Math.random() * 30) + 20,
        memory: Math.floor(Math.random() * 40) + 30,
        storage: Math.floor(Math.random() * 20) + 10
      })
    ]);

    res.json({
      success: true,
      data: {
        alertsLast24h,
        blockedLast24h,
        activeUsersNow,
        systemLoad,
        timestamp: new Date()
      }
    });
  } catch (error) {
    console.error('Get real-time stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch real-time statistics'
    });
  }
};

module.exports = {
  getDashboardOverview,
  getSecurityAlerts,
  getActivityLogs,
  getRealTimeStats
};
