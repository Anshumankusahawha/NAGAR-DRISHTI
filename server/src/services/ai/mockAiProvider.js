import {
  CATEGORIES,
  DEPARTMENT_CATEGORY_MAP,
  SEVERITIES,
} from '../../utils/constants.js';

const KEYWORD_RULES = [
  {
    category: 'open_manhole',
    keywords: [
      'manhole',
      'open pit',
      'sewer cover',
      'chamber open',
      'मैनहोल',
      'खुला गड्ढा',
      'ढक्कन',
      'mainhole',
    ],
    defaultSeverity: 'critical',
    title: 'Open manhole safety hazard on public road',
    action: 'Immediately barricade site and install replacement manhole cover',
    reasoning:
      'Uncovered sewer or storm manhole poses an acute physical safety hazard to pedestrians and vehicles.',
  },
  {
    category: 'waterlogging',
    keywords: [
      'waterlogging',
      'water logging',
      'flooded',
      'flooding',
      'stagnant water',
      'जलभराव',
      'पानी भरा',
      'jalbharav',
      'bharav',
    ],
    defaultSeverity: 'high',
    title: 'Waterlogging disrupting road movement',
    action: 'Deploy suction pump and clear catch-basin outlet',
    reasoning:
      'Standing water on road surfaces impairs traffic safety and increases vector-borne health risks.',
  },
  {
    category: 'water_leakage',
    keywords: [
      'water leak',
      'water leakage',
      'pipeline',
      'pipe burst',
      'leaking tap',
      'drinking water',
      'पानी लीक',
      'पाइप',
      'जल रिसाव',
      'paani',
    ],
    defaultSeverity: 'high',
    title: 'Municipal water pipeline leakage',
    action: 'Inspect supply line joint and shut/repair leaking valve',
    reasoning:
      'Continuous pipeline leakage causes potable water loss and weakens road sub-base.',
  },
  {
    category: 'pothole',
    keywords: [
      'pothole',
      'road damage',
      'crater',
      'broken road',
      'road crack',
      'गड्ढा',
      'सड़क टूटी',
      'gaddha',
      'sadak',
    ],
    defaultSeverity: 'high',
    title: 'Road surface pothole requiring repair',
    action: 'Patch carriageway with cold/hot bitumen mix and place caution cones',
    reasoning:
      'Damaged road surface increases accident risk, especially for two-wheelers and e-rickshaws.',
  },
  {
    category: 'streetlight',
    keywords: [
      'streetlight',
      'street light',
      'lamp post',
      'dark road',
      'bulb',
      'स्ट्रीट लाइट',
      'बत्ती',
      'अंधेरा',
      'light kharab',
      'khamba',
    ],
    defaultSeverity: 'medium',
    title: 'Non-functional streetlight on public stretch',
    action: 'Inspect feeder connection and replace faulty LED luminaire',
    reasoning:
      'Poor night illumination reduces pedestrian and commuter safety in public zones.',
  },
  {
    category: 'drainage',
    keywords: [
      'drain',
      'drainage',
      'nullah',
      'gutter',
      'choked',
      'sewage overflow',
      'नाला',
      'नाली',
      'सीवर',
      'naali',
      'nala',
    ],
    defaultSeverity: 'medium',
    title: 'Blocked roadside drain causing overflow',
    action: 'Desilt drain channel and clear solid waste blockage',
    reasoning:
      'Clogged drainage channels cause wastewater backflow and unsanitary street conditions.',
  },
  {
    category: 'garbage',
    keywords: [
      'garbage',
      'trash',
      'waste',
      'litter',
      'dump',
      'rubbish',
      'dustbin',
      'कचरा',
      'कूड़ा',
      'गंदगी',
      'kachra',
      'kuda',
      'gandagi',
      'safai',
    ],
    defaultSeverity: 'medium',
    title: 'Garbage accumulation near public roadside',
    action: 'Dispatch sanitation cart for waste clearance and area sweeping',
    reasoning:
      'Uncollected solid waste creates foul odor, pest breeding, and public hygiene concerns.',
  },
];

function detectSeverityAdjustment(textLower, baseSeverity) {
  if (
    /urgent|emergency|danger|accident|hospital|school|critical|child|children|तुरंत|खतरनाक|गंभीर/.test(
      textLower
    )
  ) {
    return baseSeverity === 'low' ? 'medium' : baseSeverity === 'medium' ? 'high' : 'critical';
  }
  if (/minor|small|slight|थोड़ा|हल्का/.test(textLower)) {
    return baseSeverity === 'critical' ? 'high' : 'low';
  }
  return baseSeverity;
}

export function mockAnalyzeComplaint({
  description = '',
  title = '',
  categoryHint = '',
  area = '',
  hasImage = false,
  imageName = '',
}) {
  const combined = `${title} ${description} ${imageName}`.toLowerCase();

  let matched = null;
  for (const rule of KEYWORD_RULES) {
    if (rule.keywords.some((kw) => combined.includes(kw))) {
      matched = rule;
      break;
    }
  }

  if (!matched && categoryHint && CATEGORIES.includes(categoryHint)) {
    matched =
      KEYWORD_RULES.find((r) => r.category === categoryHint) || {
        category: categoryHint,
        defaultSeverity: 'medium',
        title: `Civic ${categoryHint.replace('_', ' ')} issue reported`,
        action: 'Inspect reported site and schedule departmental action',
        reasoning:
          'Categorized using citizen-provided category metadata and description.',
      };
  }

  if (!matched) {
    matched = {
      category: 'garbage',
      defaultSeverity: 'medium',
      title: 'Civic sanitation or maintenance issue near public area',
      action: 'Field inspection and municipal triage',
      reasoning:
        'Demo AI heuristic suggests preliminary sanitation/civic inspection; officer review recommended.',
    };
  }

  const severity = SEVERITIES.includes(
    detectSeverityAdjustment(combined, matched.defaultSeverity)
  )
    ? detectSeverityAdjustment(combined, matched.defaultSeverity)
    : 'medium';

  const localitySuffix = area ? ` near ${area}` : '';
  const confidence = hasImage ? 0.88 : 0.79;

  return {
    category: matched.category,
    title: `${matched.title}${localitySuffix}`.slice(0, 120),
    summary: description
      ? `${description.slice(0, 140)}${description.length > 140 ? '...' : ''}`
      : `${matched.title}${localitySuffix}.`,
    severity,
    confidence,
    suggested_department:
      DEPARTMENT_CATEGORY_MAP[matched.category] || 'Sanitation Department',
    reasoning: `${matched.reasoning} (Demo AI deterministic analysis${hasImage ? ' with image attachment' : ''}; no individuals identified.)`,
    recommended_action: matched.action,
    requires_human_review: true,
    provider: 'mock',
    isDemo: true,
  };
}

export function mockVerifyResolution({
  category = 'other',
  notes = '',
  hasOriginalImage = false,
  hasResolutionImage = false,
}) {
  const notesLower = (notes || '').toLowerCase();
  if (/incomplete|pending|not fixed|partial|still|अधूरा/.test(notesLower)) {
    return {
      verdict: 'partially_resolved',
      explanation:
        'Demo verification noted pending work indicators in field notes. Human confirmation required before closing.',
      confidence: 0.64,
      requiresHumanConfirmation: true,
      provider: 'mock',
      isDemo: true,
    };
  }

  if (!hasResolutionImage) {
    return {
      verdict: 'uncertain',
      explanation:
        'No resolution photo attached for visual comparison. Officer and citizen manual confirmation required.',
      confidence: 0.55,
      requiresHumanConfirmation: true,
      provider: 'mock',
      isDemo: true,
    };
  }

  return {
    verdict: 'likely_resolved',
    explanation: hasOriginalImage
      ? `Demo vision check compared before/after evidence for ${category.replace('_', ' ')} and found remediation indicators. Human confirmation is mandatory.`
      : `Resolution evidence image uploaded for ${category.replace('_', ' ')} remediation. Human confirmation is mandatory before final closure.`,
    confidence: hasOriginalImage ? 0.86 : 0.78,
    requiresHumanConfirmation: true,
    provider: 'mock',
    isDemo: true,
  };
}
