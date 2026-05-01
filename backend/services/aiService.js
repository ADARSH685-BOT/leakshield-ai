const { SecurityAlert, ActivityLog } = require('../models');
const { v4: uuidv4 } = require('uuid');

/**
 * AI-powered data leak detection patterns
 */
const LEAK_PATTERNS = [
  {
    type: 'api_key_exposure',
    pattern: /[A-Za-z0-9]{32,}/,
    keywords: ['api_key', 'secret_key', 'access_token', 'bearer'],
    severity: 'high'
  },
  {
    type: 'credential_sharing',
    pattern: /password|pwd|pass/i,
    keywords: ['username', 'login', 'auth'],
    severity: 'critical'
  },
  {
    type: 'pii_detection',
    pattern: /\b\d{3}-\d{2}-\d{4}\b|\b\d{4}\s?\d{4}\s?\d{4}\s?\d{4}\b/,
    keywords: ['ssn', 'social security', 'credit card', 'phone'],
    severity: 'high'
  },
  {
    type: 'data_leak',
    pattern: /confidential|internal|proprietary/i,
    keywords: ['database', 'export', 'backup'],
    severity: 'medium'
  }
];

/**
 * Mock AI contextual analysis
 */
const analyzeContext = async (content, metadata = {}) => {
  try {
    const analysis = {
      isRisky: false,
      confidence: 0,
      detectedPatterns: [],
      recommendations: [],
      aiInsights: {}
    };

    // Simulate AI analysis delay
    await new Promise(resolve => setTimeout(resolve, Math.random() * 100 + 50));

    // Check against patterns
    for (const pattern of LEAK_PATTERNS) {
      const patternMatch = pattern.pattern.test(content);
      const keywordMatch = pattern.keywords.some(keyword => 
        content.toLowerCase().includes(keyword.toLowerCase())
      );

      if (patternMatch || keywordMatch) {
        analysis.isRisky = true;
        analysis.detectedPatterns.push({
          type: pattern.type,
          severity: pattern.severity,
          confidence: Math.random() * 0.4 + 0.6, // 60-100%
          match: patternMatch ? 'pattern' : 'keyword'
        });
      }
    }

    // Calculate overall confidence
    if (analysis.detectedPatterns.length > 0) {
      analysis.confidence = analysis.detectedPatterns.reduce(
        (sum, pattern) => sum + pattern.confidence, 0
      ) / analysis.detectedPatterns.length;
    }

    // Generate AI insights based on context
    analysis.aiInsights = {
      communicationChannel: metadata.source || 'unknown',
      userBehaviorScore: Math.random() * 100,
      contentSensitivity: analysis.isRisky ? 'high' : 'low',
      similarIncidents: Math.floor(Math.random() * 10),
      riskFactors: analysis.detectedPatterns.map(p => p.type)
    };

    // Generate recommendations
    if (analysis.isRisky) {
      analysis.recommendations = [
        'Block content transmission immediately',
        'Notify security team',
        'Require additional approval for sharing',
        'Apply data masking/redaction',
        'Audit user permissions'
      ];
    } else {
      analysis.recommendations = [
        'Allow with monitoring',
        'Log for compliance audit'
      ];
    }

    return analysis;
  } catch (error) {
    console.error('AI analysis error:', error);
    return {
      isRisky: false,
      confidence: 0,
      detectedPatterns: [],
      recommendations: ['Log for manual review'],
      aiInsights: { error: 'Analysis failed' }
    };
  }
};

/**
 * Process content and create security alert if needed
 */
const processContent = async (organizationId, userId, content, metadata) => {
  try {
    const analysis = await analyzeContext(content, metadata);

    if (analysis.isRisky && analysis.confidence > 0.7) {
      // Determine the most severe pattern detected
      const highestSeverityPattern = analysis.detectedPatterns
        .sort((a, b) => {
          const severityOrder = { low: 1, medium: 2, high: 3, critical: 4 };
          return severityOrder[b.severity] - severityOrder[a.severity];
        })[0];

      // Create security alert
      const alert = await SecurityAlert.create({
        organizationId,
        userId,
        type: highestSeverityPattern.type,
        severity: highestSeverityPattern.severity,
        title: `${highestSeverityPattern.type.replace('_', ' ').toUpperCase()} Detected`,
        description: `AI detected potential ${highestSeverityPattern.type} in ${metadata.source || 'content'} with ${Math.round(analysis.confidence * 100)}% confidence.`,
        source: metadata.source || 'ai_detection',
        metadata: {
          analysis,
          content: content.substring(0, 500), // First 500 chars for reference
          originalMetadata: metadata
        },
        blockedAt: analysis.confidence > 0.9 ? new Date() : null
      });

      return {
        blocked: analysis.confidence > 0.9,
        alert,
        analysis
      };
    }

    return {
      blocked: false,
      alert: null,
      analysis
    };
  } catch (error) {
    console.error('Content processing error:', error);
    throw error;
  }
};

/**
 * Generate mock real-time threat intelligence
 */
const getThreatIntelligence = () => {
  const threats = [
    'Advanced Persistent Threat (APT) activity detected',
    'New malware variant identified in the wild',
    'Data breach at major enterprise customer',
    'Phishing campaign targeting financial sector',
    'Zero-day vulnerability disclosed',
    'Insider threat patterns increasing',
    'Ransomware activity spike detected'
  ];

  return {
    threatLevel: Math.random() > 0.7 ? 'high' : 'medium',
    activeThreats: Math.floor(Math.random() * 15) + 5,
    newIndicators: Math.floor(Math.random() * 50) + 10,
    latestThreat: threats[Math.floor(Math.random() * threats.length)],
    lastUpdate: new Date()
  };
};

/**
 * Simulate behavioral analysis
 */
const analyzeBehavior = (userId, activities) => {
  const analysis = {
    riskScore: Math.random() * 100,
    anomalyDetected: Math.random() > 0.8,
    patterns: [],
    recommendations: []
  };

  // Mock behavioral patterns
  if (activities.length > 10) {
    analysis.patterns.push('High activity volume');
  }

  if (Math.random() > 0.5) {
    analysis.patterns.push('Unusual access times');
  }

  if (analysis.riskScore > 70) {
    analysis.recommendations.push('Review user permissions');
    analysis.recommendations.push('Enable additional monitoring');
  }

  return analysis;
};

/**
 * Mock compliance scanning
 */
const scanForCompliance = (content, complianceTypes = ['GDPR', 'HIPAA']) => {
  const results = {};

  complianceTypes.forEach(type => {
    results[type] = {
      compliant: Math.random() > 0.3,
      issues: Math.floor(Math.random() * 5),
      riskLevel: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
      recommendations: [
        'Apply data classification',
        'Implement access controls',
        'Enable audit logging'
      ]
    };
  });

  return {
    overallCompliance: Object.values(results).every(r => r.compliant),
    results,
    scanDate: new Date()
  };
};

/**
 * Generate synthetic security events for testing
 */
const generateSyntheticEvents = async (organizationId, count = 10) => {
  const events = [];
  const eventTypes = ['data_leak', 'policy_violation', 'suspicious_activity', 'unauthorized_access'];
  const severities = ['low', 'medium', 'high', 'critical'];
  const sources = ['slack', 'email', 'github', 'file_system', 'database'];

  for (let i = 0; i < count; i++) {
    const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const severity = severities[Math.floor(Math.random() * severities.length)];
    const source = sources[Math.floor(Math.random() * sources.length)];

    const event = {
      organizationId,
      type,
      severity,
      title: `Synthetic ${type} event #${i + 1}`,
      description: `AI-generated test event for ${type} from ${source}`,
      source,
      metadata: {
        synthetic: true,
        confidence: Math.random(),
        timestamp: new Date()
      }
    };

    events.push(event);
  }

  return events;
};

module.exports = {
  analyzeContext,
  processContent,
  getThreatIntelligence,
  analyzeBehavior,
  scanForCompliance,
  generateSyntheticEvents,
  LEAK_PATTERNS
};
