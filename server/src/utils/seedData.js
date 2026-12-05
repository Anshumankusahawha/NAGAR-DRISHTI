import bcrypt from 'bcryptjs';

// Fixed deterministic IDs for demo mode & clean cross-referencing
export const DEMO_IDS = {
  departments: {
    sanitation: '65f000000000000000000101',
    roads: '65f000000000000000000102',
    water: '65f000000000000000000103',
    electrical: '65f000000000000000000104',
    drainage: '65f000000000000000000105',
    sewerage: '65f000000000000000000106',
  },
  users: {
    admin: '65f000000000000000000201',
    officer1: '65f000000000000000000202',
    officer2: '65f000000000000000000203',
    citizen1: '65f000000000000000000204',
    citizen2: '65f000000000000000000205',
  },
};

export function createSeedData() {
  const now = Date.now();
  const hoursAgo = (h) => new Date(now - h * 3600 * 1000);
  const hoursFromNow = (h) => new Date(now + h * 3600 * 1000);

  const demoPassHash = bcrypt.hashSync('Demo@1234', 10);

  const departments = [
    {
      _id: DEMO_IDS.departments.sanitation,
      name: 'Sanitation Department',
      code: 'SAN',
      description:
        'Handles solid waste collection, roadside garbage clearance, and market cleaning across Varanasi wards.',
      categories: ['garbage', 'other'],
      contactEmail: 'sanitation-demo@nagardrishti.example.in',
      slaHours: 24,
      isActive: true,
      createdAt: hoursAgo(720),
      updatedAt: hoursAgo(720),
    },
    {
      _id: DEMO_IDS.departments.roads,
      name: 'Road Maintenance Department',
      code: 'RMD',
      description:
        'Responsible for pothole patching, road resurfacing, divider repair, and footpath maintenance.',
      categories: ['pothole'],
      contactEmail: 'roads-demo@nagardrishti.example.in',
      slaHours: 48,
      isActive: true,
      createdAt: hoursAgo(720),
      updatedAt: hoursAgo(720),
    },
    {
      _id: DEMO_IDS.departments.water,
      name: 'Water Supply Department',
      code: 'WSD',
      description:
        'Manages drinking water pipelines, burst mains, valve leaks, and public standpost repairs.',
      categories: ['water_leakage'],
      contactEmail: 'water-demo@nagardrishti.example.in',
      slaHours: 18,
      isActive: true,
      createdAt: hoursAgo(720),
      updatedAt: hoursAgo(720),
    },
    {
      _id: DEMO_IDS.departments.electrical,
      name: 'Electrical Department',
      code: 'ELC',
      description:
        'Maintains LED streetlights, high-mast lighting at ghats and crossings, and feeder pillars.',
      categories: ['streetlight'],
      contactEmail: 'electrical-demo@nagardrishti.example.in',
      slaHours: 36,
      isActive: true,
      createdAt: hoursAgo(720),
      updatedAt: hoursAgo(720),
    },
    {
      _id: DEMO_IDS.departments.drainage,
      name: 'Drainage Department',
      code: 'DRN',
      description:
        'Clears storm-water drains, addresses waterlogging hotspots, and desilts roadside nullahs.',
      categories: ['drainage', 'waterlogging'],
      contactEmail: 'drainage-demo@nagardrishti.example.in',
      slaHours: 24,
      isActive: true,
      createdAt: hoursAgo(720),
      updatedAt: hoursAgo(720),
    },
    {
      _id: DEMO_IDS.departments.sewerage,
      name: 'Sewerage Department',
      code: 'SEW',
      description:
        'Secures open manholes, replaces broken chamber covers, and repairs underground sewer lines.',
      categories: ['open_manhole'],
      contactEmail: 'sewerage-demo@nagardrishti.example.in',
      slaHours: 12,
      isActive: true,
      createdAt: hoursAgo(720),
      updatedAt: hoursAgo(720),
    },
  ];

  const users = [
    {
      _id: DEMO_IDS.users.admin,
      name: 'Vikramaditya Tiwari (Demo Admin)',
      email: 'admin@nagardrishti.demo',
      passwordHash: demoPassHash,
      role: 'admin',
      preferredLanguage: 'en',
      phone: '9000000001',
      departmentId: null,
      area: 'Sigra Command Center',
      isVerified: true,
      isActive: true,
      createdAt: hoursAgo(600),
      updatedAt: hoursAgo(600),
    },
    {
      _id: DEMO_IDS.users.officer1,
      name: 'Rajeshwar Mishra (Demo Officer)',
      email: 'officer.sanitation@nagardrishti.demo',
      passwordHash: demoPassHash,
      role: 'officer',
      preferredLanguage: 'hi',
      phone: '9000000002',
      departmentId: DEMO_IDS.departments.sanitation,
      area: 'Dashashwamedh & Godowlia Zone',
      isVerified: true,
      isActive: true,
      createdAt: hoursAgo(580),
      updatedAt: hoursAgo(580),
    },
    {
      _id: DEMO_IDS.users.officer2,
      name: 'Ananya Srivastava (Demo Officer)',
      email: 'officer.infra@nagardrishti.demo',
      passwordHash: demoPassHash,
      role: 'officer',
      preferredLanguage: 'en',
      phone: '9000000003',
      departmentId: DEMO_IDS.departments.roads,
      area: 'Lanka, BHU & Sigra Zone',
      isVerified: true,
      isActive: true,
      createdAt: hoursAgo(560),
      updatedAt: hoursAgo(560),
    },
    {
      _id: DEMO_IDS.users.citizen1,
      name: 'Aarav Pandey (Demo Citizen)',
      email: 'citizen@nagardrishti.demo',
      passwordHash: demoPassHash,
      role: 'citizen',
      preferredLanguage: 'hi',
      phone: '9000000004',
      departmentId: null,
      area: 'Lanka, Varanasi',
      isVerified: true,
      isActive: true,
      createdAt: hoursAgo(500),
      updatedAt: hoursAgo(500),
    },
    {
      _id: DEMO_IDS.users.citizen2,
      name: 'Meera Chaturvedi (Demo Citizen)',
      email: 'meera@nagardrishti.demo',
      passwordHash: demoPassHash,
      role: 'citizen',
      preferredLanguage: 'en',
      phone: '9000000005',
      departmentId: null,
      area: 'Sigra, Varanasi',
      isVerified: true,
      isActive: true,
      createdAt: hoursAgo(480),
      updatedAt: hoursAgo(480),
    },
  ];

  // 22 realistic synthetic Varanasi civic complaints across all categories and statuses
  const rawComplaints = [
    {
      complaintId: 'ND-VNS-1001',
      title: 'Overflowing garbage vat near Lanka Crossing',
      description:
        'Daily household and vendor waste has overflowed around the corner bin near Lanka Gate, causing foul odor and blocking pedestrian movement.',
      category: 'garbage',
      severity: 'high',
      status: 'in_progress',
      citizenId: DEMO_IDS.users.citizen1,
      departmentId: DEMO_IDS.departments.sanitation,
      assignedOfficerId: DEMO_IDS.users.officer1,
      location: {
        address: 'Lanka Gate Road, Near BHU Main Entrance',
        landmark: 'Opposite Lanka Police Chowki',
        latitude: 25.2797,
        longitude: 82.9996,
        area: 'Lanka',
        isApproximate: false,
      },
      createdOffsetHours: 14,
      dueOffsetHours: 10,
    },
    {
      complaintId: 'ND-VNS-1002',
      title: 'Deep pothole on Sigra-Rathyatra main carriageway',
      description:
        'A wide pothole about 2 feet across near the Rathyatra crossing is forcing two-wheelers to swerve abruptly during evening traffic.',
      category: 'pothole',
      severity: 'high',
      status: 'assigned',
      citizenId: DEMO_IDS.users.citizen2,
      departmentId: DEMO_IDS.departments.roads,
      assignedOfficerId: DEMO_IDS.users.officer2,
      location: {
        address: 'Rathyatra Crossing, Sigra Road',
        landmark: 'Near Rathyatra Chauraha Traffic Signal',
        latitude: 25.3075,
        longitude: 82.9912,
        area: 'Sigra',
        isApproximate: false,
      },
      createdOffsetHours: 22,
      dueOffsetHours: 26,
    },
    {
      complaintId: 'ND-VNS-1003',
      title: 'Clean drinking water pipeline leakage near Assi Ghat',
      description:
        'Joint of the roadside water supply pipe has ruptured, leading to continuous wastage of potable water and slippery lanes.',
      category: 'water_leakage',
      severity: 'high',
      status: 'resolved',
      citizenId: DEMO_IDS.users.citizen1,
      departmentId: DEMO_IDS.departments.water,
      assignedOfficerId: DEMO_IDS.users.officer2,
      location: {
        address: 'Assi Ghat Approach Road, Bhadaini',
        landmark: 'Near Assi Ghat Subah-e-Banaras Stage',
        latitude: 25.2896,
        longitude: 83.0067,
        area: 'Assi Ghat',
        isApproximate: false,
      },
      createdOffsetHours: 48,
      resolvedOffsetHours: 18,
      dueOffsetHours: -6,
    },
    {
      complaintId: 'ND-VNS-1004',
      title: 'Streetlights non-functional along Dashashwamedh approach lane',
      description:
        'Four consecutive LED streetlight poles are off after 6:30 PM, creating dark spots for evening commuters and elderly residents.',
      category: 'streetlight',
      severity: 'medium',
      status: 'verified',
      citizenId: DEMO_IDS.users.citizen2,
      departmentId: DEMO_IDS.departments.electrical,
      assignedOfficerId: DEMO_IDS.users.officer2,
      location: {
        address: 'Dashashwamedh Road, Godowlia',
        landmark: 'Near Godowlia Chauraha',
        latitude: 25.3091,
        longitude: 83.0082,
        area: 'Godowlia',
        isApproximate: false,
      },
      createdOffsetHours: 96,
      resolvedOffsetHours: 70,
      verifiedOffsetHours: 60,
      dueOffsetHours: -20,
    },
    {
      complaintId: 'ND-VNS-1005',
      title: 'Open manhole without cover near Cantt Station Road',
      description:
        'Storm/sewer manhole cover has cracked and collapsed, leaving an open pit near the bus bay pedestrian walkway.',
      category: 'open_manhole',
      severity: 'critical',
      status: 'assigned',
      citizenId: DEMO_IDS.users.citizen1,
      departmentId: DEMO_IDS.departments.sewerage,
      assignedOfficerId: DEMO_IDS.users.officer2,
      location: {
        address: 'Station Road, Varanasi Junction',
        landmark: 'Outside Cantt Railway Station Gate 2',
        latitude: 25.3266,
        longitude: 82.9862,
        area: 'Cantt',
        isApproximate: false,
      },
      createdOffsetHours: 6,
      dueOffsetHours: 6,
    },
    {
      complaintId: 'ND-VNS-1006',
      title: 'Blocked roadside drain overflowing in Bhelupur',
      description:
        'Plastic debris and silt have choked the covered drain outside residential houses, causing dirty water backflow.',
      category: 'drainage',
      severity: 'medium',
      status: 'in_progress',
      citizenId: DEMO_IDS.users.citizen2,
      departmentId: DEMO_IDS.departments.drainage,
      assignedOfficerId: DEMO_IDS.users.officer1,
      location: {
        address: 'Bhelupur Main Road, Near Water Tank',
        landmark: 'Jal Sansthan Compound Gate',
        latitude: 25.2994,
        longitude: 82.9964,
        area: 'Bhelupur',
        isApproximate: false,
      },
      createdOffsetHours: 30,
      dueOffsetHours: -6, // Overdue demo case
    },
    {
      complaintId: 'ND-VNS-1007',
      title: 'Severe waterlogging near Girjaghar Crossing',
      description:
        'Ankle-deep water accumulation after pipeline flushing and blocked catch-basin near Girjaghar market.',
      category: 'waterlogging',
      severity: 'high',
      status: 'ai_analyzed',
      citizenId: DEMO_IDS.users.citizen1,
      departmentId: DEMO_IDS.departments.drainage,
      assignedOfficerId: null,
      location: {
        address: 'Girjaghar Crossing, Luxa Road',
        landmark: 'Near Church Square',
        latitude: 25.3084,
        longitude: 83.0031,
        area: 'Luxa',
        isApproximate: false,
      },
      createdOffsetHours: 8,
      dueOffsetHours: 16,
    },
    {
      complaintId: 'ND-VNS-1008',
      title: 'Dumped construction rubble and garbage near Chowk',
      description:
        'Unattended mixed waste and construction bags dumped on the lane corner obstructing morning waste-collection carts.',
      category: 'garbage',
      severity: 'medium',
      status: 'reported',
      citizenId: DEMO_IDS.users.citizen2,
      departmentId: DEMO_IDS.departments.sanitation,
      assignedOfficerId: null,
      location: {
        address: 'Chowk Thana Lane, Maidagin Road',
        landmark: 'Behind Chowk Post Office',
        latitude: 25.3168,
        longitude: 83.0124,
        area: 'Chowk',
        isApproximate: false,
      },
      createdOffsetHours: 3,
      dueOffsetHours: 21,
    },
    {
      complaintId: 'ND-VNS-1009',
      title: 'Damaged road edge near Sarnath Museum Approach',
      description:
        'Road shoulder has eroded along 15 meters of the Sarnath approach lane, causing water puddles and rickshaw imbalance.',
      category: 'pothole',
      severity: 'medium',
      status: 'verified',
      citizenId: DEMO_IDS.users.citizen1,
      departmentId: DEMO_IDS.departments.roads,
      assignedOfficerId: DEMO_IDS.users.officer2,
      location: {
        address: 'Sarnath Station Road',
        landmark: 'Near Archaeological Museum Gate',
        latitude: 25.3765,
        longitude: 83.0226,
        area: 'Sarnath',
        isApproximate: false,
      },
      createdOffsetHours: 130,
      resolvedOffsetHours: 98,
      verifiedOffsetHours: 84,
      dueOffsetHours: -40,
    },
    {
      complaintId: 'ND-VNS-1010',
      title: 'Streetlight flickering near Nadesar Park',
      description:
        'One pole light flickers continuously and two nearby poles stay dim throughout the night.',
      category: 'streetlight',
      severity: 'low',
      status: 'resolved',
      citizenId: DEMO_IDS.users.citizen2,
      departmentId: DEMO_IDS.departments.electrical,
      assignedOfficerId: DEMO_IDS.users.officer2,
      location: {
        address: 'Nadesar Main Road',
        landmark: 'Opposite Nadesar Palace Park',
        latitude: 25.3315,
        longitude: 82.9905,
        area: 'Nadesar',
        isApproximate: false,
      },
      createdOffsetHours: 64,
      resolvedOffsetHours: 28,
      dueOffsetHours: -12,
    },
    {
      complaintId: 'ND-VNS-1011',
      title: 'Garbage pileup near Kabir Chaura Hospital Gate',
      description:
        'Overflowing bin outside market stalls near hospital approach requires urgent sanitization and clearance.',
      category: 'garbage',
      severity: 'high',
      status: 'verified',
      citizenId: DEMO_IDS.users.citizen1,
      departmentId: DEMO_IDS.departments.sanitation,
      assignedOfficerId: DEMO_IDS.users.officer1,
      location: {
        address: 'Kabir Chaura Road',
        landmark: 'Near Divisional Hospital Gate',
        latitude: 25.3198,
        longitude: 83.0056,
        area: 'Kabir Chaura',
        isApproximate: false,
      },
      createdOffsetHours: 110,
      resolvedOffsetHours: 90,
      verifiedOffsetHours: 82,
      dueOffsetHours: -30,
    },
    {
      complaintId: 'ND-VNS-1012',
      title: 'Leaking municipal water valve in Mahmoorganj',
      description:
        'Underground valve box is leaking water continuously onto the service lane.',
      category: 'water_leakage',
      severity: 'medium',
      status: 'in_progress',
      citizenId: DEMO_IDS.users.citizen2,
      departmentId: DEMO_IDS.departments.water,
      assignedOfficerId: DEMO_IDS.users.officer2,
      location: {
        address: 'Mahmoorganj Main Road',
        landmark: 'Near Akashvani Kendra',
        latitude: 25.3027,
        longitude: 82.9789,
        area: 'Mahmoorganj',
        isApproximate: false,
      },
      createdOffsetHours: 19,
      dueOffsetHours: -1, // Overdue
    },
    {
      complaintId: 'ND-VNS-1013',
      title: 'Open sewer chamber near Shivpur Mandi',
      description:
        'Chamber slab shifted sideways near vegetable market entrance creating hazard for carts and pedestrians.',
      category: 'open_manhole',
      severity: 'critical',
      status: 'in_progress',
      citizenId: DEMO_IDS.users.citizen1,
      departmentId: DEMO_IDS.departments.sewerage,
      assignedOfficerId: DEMO_IDS.users.officer2,
      location: {
        address: 'Shivpur Bypass Market Road',
        landmark: 'Near Shivpur Mini Stadium',
        latitude: 25.3568,
        longitude: 82.9612,
        area: 'Shivpur',
        isApproximate: false,
      },
      createdOffsetHours: 15,
      dueOffsetHours: -3, // Overdue
    },
    {
      complaintId: 'ND-VNS-1014',
      title: 'Choked storm drain at Pandeypur Chauraha',
      description:
        'Stormwater grating clogged with leaves and plastic, causing stagnant foul water near bus stop.',
      category: 'drainage',
      severity: 'medium',
      status: 'assigned',
      citizenId: DEMO_IDS.users.citizen2,
      departmentId: DEMO_IDS.departments.drainage,
      assignedOfficerId: DEMO_IDS.users.officer1,
      location: {
        address: 'Pandeypur Chauraha, Azamgarh Road',
        landmark: 'Near Pandeypur Flyover Ramp',
        latitude: 25.3492,
        longitude: 82.9935,
        area: 'Pandeypur',
        isApproximate: false,
      },
      createdOffsetHours: 12,
      dueOffsetHours: 12,
    },
    {
      complaintId: 'ND-VNS-1015',
      title: 'Water stagnation near Durgakund Temple lane',
      description:
        'Rain and overflow water collecting near temple pond walkway due to blocked side channel.',
      category: 'waterlogging',
      severity: 'medium',
      status: 'resolved',
      citizenId: DEMO_IDS.users.citizen1,
      departmentId: DEMO_IDS.departments.drainage,
      assignedOfficerId: DEMO_IDS.users.officer1,
      location: {
        address: 'Durgakund Road, Jawahar Nagar',
        landmark: 'Near Durgakund Main Gate',
        latitude: 25.2889,
        longitude: 82.9992,
        area: 'Durgakund',
        isApproximate: false,
      },
      createdOffsetHours: 76,
      resolvedOffsetHours: 50,
      dueOffsetHours: -10,
    },
    {
      complaintId: 'ND-VNS-1016',
      title: 'Broken footpath tiles near Sigra Stadium',
      description:
        'Uneven paving slabs along the stadium outer footpath make walking difficult for senior citizens.',
      category: 'other',
      severity: 'low',
      status: 'verified',
      citizenId: DEMO_IDS.users.citizen2,
      departmentId: DEMO_IDS.departments.sanitation,
      assignedOfficerId: DEMO_IDS.users.officer1,
      location: {
        address: 'Dr. Sampurnanand Stadium Road, Sigra',
        landmark: 'Sigra Stadium Gate 1',
        latitude: 25.3106,
        longitude: 82.9879,
        area: 'Sigra',
        isApproximate: false,
      },
      createdOffsetHours: 160,
      resolvedOffsetHours: 118,
      verifiedOffsetHours: 108,
      dueOffsetHours: -60,
    },
    {
      complaintId: 'ND-VNS-1017',
      title: 'Pothole cluster near Paharia Mandi entry',
      description:
        'Heavy truck movement has created three deep craters near the mandi entry gate.',
      category: 'pothole',
      severity: 'high',
      status: 'reopened',
      citizenId: DEMO_IDS.users.citizen1,
      departmentId: DEMO_IDS.departments.roads,
      assignedOfficerId: DEMO_IDS.users.officer2,
      location: {
        address: 'Paharia Road, Sarnath Link',
        landmark: 'Paharia Krishi Mandi Gate',
        latitude: 25.3596,
        longitude: 83.0059,
        area: 'Paharia',
        isApproximate: false,
      },
      createdOffsetHours: 88,
      dueOffsetHours: 8,
    },
    {
      complaintId: 'ND-VNS-1018',
      title: 'Garbage heap beside Chetganj vegetable lane',
      description:
        'Organic market waste has accumulated for two days beside the corner transformer enclosure.',
      category: 'garbage',
      severity: 'high',
      status: 'verified',
      citizenId: DEMO_IDS.users.citizen2,
      departmentId: DEMO_IDS.departments.sanitation,
      assignedOfficerId: DEMO_IDS.users.officer1,
      location: {
        address: 'Chetganj Main Road',
        landmark: 'Near Chetganj Police Station',
        latitude: 25.3174,
        longitude: 82.9998,
        area: 'Chetganj',
        isApproximate: false,
      },
      createdOffsetHours: 144,
      resolvedOffsetHours: 124,
      verifiedOffsetHours: 116,
      dueOffsetHours: -50,
    },
    {
      complaintId: 'ND-VNS-1019',
      title: 'Streetlight outage near Ravidas Gate park',
      description:
        'Park perimeter light pole is dead since storm winds earlier this week.',
      category: 'streetlight',
      severity: 'medium',
      status: 'ai_analyzed',
      citizenId: DEMO_IDS.users.citizen1,
      departmentId: DEMO_IDS.departments.electrical,
      assignedOfficerId: null,
      location: {
        address: 'Ravidas Gate Road, Nagwa',
        landmark: 'Sant Ravidas Smarak Park Gate',
        latitude: 25.2768,
        longitude: 83.0054,
        area: 'Nagwa',
        isApproximate: false,
      },
      createdOffsetHours: 10,
      dueOffsetHours: 26,
    },
    {
      complaintId: 'ND-VNS-1020',
      title: 'Water leakage at Orderly Bazar standpost',
      description:
        'Broken tap assembly on public standpost causing continuous water flow onto street.',
      category: 'water_leakage',
      severity: 'low',
      status: 'verified',
      citizenId: DEMO_IDS.users.citizen2,
      departmentId: DEMO_IDS.departments.water,
      assignedOfficerId: DEMO_IDS.users.officer2,
      location: {
        address: 'Orderly Bazar Main Lane',
        landmark: 'Near Orderly Bazar Crossing',
        latitude: 25.3352,
        longitude: 82.9871,
        area: 'Orderly Bazar',
        isApproximate: false,
      },
      createdOffsetHours: 170,
      resolvedOffsetHours: 152,
      verifiedOffsetHours: 145,
      dueOffsetHours: -72,
    },
    {
      complaintId: 'ND-VNS-1021',
      title: 'Overflowing drain near Kashi Vishwanath Corridor East',
      description:
        'Small service drain near Chowk lane needs desilting to prevent evening foot-traffic splashing.',
      category: 'drainage',
      severity: 'high',
      status: 'verified',
      citizenId: DEMO_IDS.users.citizen1,
      departmentId: DEMO_IDS.departments.drainage,
      assignedOfficerId: DEMO_IDS.users.officer1,
      location: {
        address: 'Bansphatak Lane, Chowk',
        landmark: 'Near Bansphatak Market',
        latitude: 25.3122,
        longitude: 83.0099,
        area: 'Chowk',
        isApproximate: false,
      },
      createdOffsetHours: 190,
      resolvedOffsetHours: 168,
      verifiedOffsetHours: 160,
      dueOffsetHours: -80,
    },
    {
      complaintId: 'ND-VNS-1022',
      title: 'Roadside garbage bin damaged near Lanka Sankat Mochan Road',
      description:
        'Plastic bin broken and waste scattered along the sidewalk near Sankat Mochan turn.',
      category: 'garbage',
      severity: 'medium',
      status: 'assigned',
      citizenId: DEMO_IDS.users.citizen1,
      departmentId: DEMO_IDS.departments.sanitation,
      assignedOfficerId: DEMO_IDS.users.officer1,
      location: {
        address: 'Sankat Mochan Road, Lanka',
        landmark: 'Near Tulsi Manas Mandir Crossing',
        latitude: 25.2842,
        longitude: 82.9999,
        area: 'Lanka',
        isApproximate: false,
      },
      createdOffsetHours: 16,
      dueOffsetHours: 8,
    },
  ];

  const deptById = Object.fromEntries(departments.map((d) => [d._id, d]));
  const userById = Object.fromEntries(users.map((u) => [u._id, u]));

  const complaints = rawComplaints.map((item, idx) => {
    const createdAt = hoursAgo(item.createdOffsetHours);
    const dept = deptById[item.departmentId];
    const officer = item.assignedOfficerId
      ? userById[item.assignedOfficerId]
      : null;

    const timeline = [
      {
        status: 'reported',
        label: 'Complaint Reported',
        note: 'Submitted by citizen through Nagar Drishti portal.',
        actorId: item.citizenId,
        actorName: userById[item.citizenId]?.name || 'Citizen',
        actorRole: 'citizen',
        visibility: 'public',
        timestamp: createdAt,
      },
    ];

    if (item.status !== 'reported') {
      timeline.push({
        status: 'ai_analyzed',
        label: 'AI Triage Completed',
        note: `Categorized as ${item.category.replace('_', ' ')} and routed to ${dept?.name || 'Department'}.`,
        actorId: 'system',
        actorName: 'Nagar Drishti AI',
        actorRole: 'system',
        visibility: 'public',
        timestamp: new Date(createdAt.getTime() + 5 * 60 * 1000),
      });
    }

    if (
      ['assigned', 'in_progress', 'resolved', 'verified', 'reopened'].includes(
        item.status
      ) &&
      officer
    ) {
      timeline.push({
        status: 'assigned',
        label: 'Assigned to Municipal Officer',
        note: `Assigned to ${officer.name} (${dept?.name}).`,
        actorId: DEMO_IDS.users.admin,
        actorName: userById[DEMO_IDS.users.admin].name,
        actorRole: 'admin',
        visibility: 'public',
        timestamp: new Date(createdAt.getTime() + 60 * 60 * 1000),
      });
    }

    if (
      ['in_progress', 'resolved', 'verified', 'reopened'].includes(item.status) &&
      officer
    ) {
      timeline.push({
        status: 'in_progress',
        label: 'Field Action Started',
        note: 'Field inspection crew dispatched to site.',
        actorId: officer._id,
        actorName: officer.name,
        actorRole: 'officer',
        visibility: 'public',
        timestamp: new Date(createdAt.getTime() + 3 * 3600 * 1000),
      });
    }

    let resolutionEvidence = {
      images: [],
      notes: '',
      resolvedById: null,
      resolvedByName: '',
      resolvedAt: null,
    };

    let resolutionVerification = {
      verdict: undefined,
      explanation: '',
      confidence: null,
      provider: 'mock',
      isDemo: true,
      verifiedByHuman: false,
      humanConfirmedBy: null,
      verifiedAt: null,
    };

    let citizenFeedback = {
      rating: null,
      comment: '',
      confirmedResolved: false,
      submittedAt: null,
    };

    if (['resolved', 'verified', 'reopened'].includes(item.status)) {
      const resolvedAt = item.resolvedOffsetHours
        ? hoursAgo(item.resolvedOffsetHours)
        : new Date(createdAt.getTime() + 12 * 3600 * 1000);
      timeline.push({
        status: 'resolved',
        label: 'Marked Resolved by Officer',
        note: 'Remediation work completed and site cleaned/repaired.',
        actorId: officer?._id || DEMO_IDS.users.officer1,
        actorName: officer?.name || 'Municipal Officer',
        actorRole: 'officer',
        visibility: 'public',
        timestamp: resolvedAt,
      });

      resolutionEvidence = {
        images: [],
        notes: 'Site remediation completed and inspected by municipal field team (synthetic demo record).',
        resolvedById: officer?._id || DEMO_IDS.users.officer1,
        resolvedByName: officer?.name || 'Municipal Officer',
        resolvedAt,
      };

      resolutionVerification = {
        verdict: item.status === 'reopened' ? 'partially_resolved' : 'likely_resolved',
        explanation:
          item.status === 'reopened'
            ? 'Demo verification flagged partial patch durability; awaiting re-inspection.'
            : 'Demo AI comparison indicates remediation action aligns with reported issue. Human confirmation required.',
        confidence: item.status === 'reopened' ? 0.62 : 0.89,
        provider: 'mock',
        isDemo: true,
        verifiedByHuman: item.status === 'verified',
        humanConfirmedBy: item.status === 'verified' ? item.citizenId : null,
        verifiedAt: item.verifiedOffsetHours
          ? hoursAgo(item.verifiedOffsetHours)
          : null,
      };
    }

    if (item.status === 'verified') {
      const verifiedAt = hoursAgo(item.verifiedOffsetHours || 12);
      timeline.push({
        status: 'verified',
        label: 'Resolution Verified by Citizen',
        note: 'Citizen confirmed the civic issue has been resolved.',
        actorId: item.citizenId,
        actorName: userById[item.citizenId]?.name || 'Citizen',
        actorRole: 'citizen',
        visibility: 'public',
        timestamp: verifiedAt,
      });
      citizenFeedback = {
        rating: idx % 2 === 0 ? 5 : 4,
        comment: 'Prompt action by the Varanasi municipal team.',
        confirmedResolved: true,
        submittedAt: verifiedAt,
      };
    }

    if (item.status === 'reopened') {
      timeline.push({
        status: 'reopened',
        label: 'Complaint Reopened by Citizen',
        note: 'Patch loosened after heavy traffic; re-repair requested.',
        actorId: item.citizenId,
        actorName: userById[item.citizenId]?.name || 'Citizen',
        actorRole: 'citizen',
        visibility: 'public',
        timestamp: hoursAgo(12),
      });
    }

    return {
      _id: `65f000000000000000001${String(idx + 1).padStart(3, '0')}`,
      complaintId: item.complaintId,
      title: item.title,
      description: item.description,
      category: item.category,
      severity: item.severity,
      status: item.status,
      citizenId: item.citizenId,
      departmentId: item.departmentId,
      assignedOfficerId: item.assignedOfficerId,
      location: item.location,
      contactPreference: 'in_app',
      consentGiven: true,
      images: [],
      supportingEvidence: [],
      aiAnalysis: {
        category: item.category,
        title: item.title,
        summary: item.description.slice(0, 120),
        severity: item.severity,
        confidence: 0.86 + (idx % 10) * 0.01,
        suggested_department: dept?.name || 'Municipal General Works',
        reasoning: `Automated triage matched civic keywords and ${item.location.area} locality context.`,
        recommended_action: 'Field inspection and standard municipal remediation',
        requires_human_review: true,
        provider: 'mock',
        isDemo: true,
        analyzedAt: new Date(createdAt.getTime() + 5 * 60 * 1000),
      },
      duplicateOf: null,
      supporters: [item.citizenId],
      supporterCount: 1 + (idx % 4),
      timeline,
      internalNotes: officer
        ? [
            {
              note: `Internal demo dispatch note for ${item.location.area} ward crew.`,
              authorId: officer._id,
              authorName: officer.name,
              createdAt: new Date(createdAt.getTime() + 2 * 3600 * 1000),
            },
          ]
        : [],
      resolutionEvidence,
      resolutionVerification,
      citizenFeedback,
      dueAt: hoursFromNow(item.dueOffsetHours || 24),
      isDemoData: true,
      createdAt,
      updatedAt: timeline[timeline.length - 1].timestamp,
    };
  });

  const notifications = [
    {
      _id: '65f000000000000000002001',
      userId: DEMO_IDS.users.citizen1,
      title: 'Resolution Ready for Confirmation',
      message:
        'ND-VNS-1003 (Water leakage near Assi Ghat) was marked resolved. Please verify and share feedback.',
      complaintId: 'ND-VNS-1003',
      read: false,
      createdAt: hoursAgo(18),
      updatedAt: hoursAgo(18),
    },
    {
      _id: '65f000000000000000002002',
      userId: DEMO_IDS.users.citizen1,
      title: 'Officer Dispatched',
      message:
        'ND-VNS-1001 (Garbage near Lanka Crossing) is now In Progress with Sanitation Department.',
      complaintId: 'ND-VNS-1001',
      read: false,
      createdAt: hoursAgo(10),
      updatedAt: hoursAgo(10),
    },
    {
      _id: '65f000000000000000002003',
      userId: DEMO_IDS.users.officer1,
      title: 'New Assigned Complaint',
      message: 'ND-VNS-1022 (Lanka Sankat Mochan Road) assigned to you.',
      complaintId: 'ND-VNS-1022',
      read: false,
      createdAt: hoursAgo(15),
      updatedAt: hoursAgo(15),
    },
  ];

  const auditLogs = [
    {
      _id: '65f000000000000000003001',
      actorId: DEMO_IDS.users.admin,
      actorName: userById[DEMO_IDS.users.admin].name,
      actorRole: 'admin',
      action: 'DEMO_SEED_INITIALIZED',
      entityType: 'System',
      entityId: 'varanasi-demo',
      metadata: {
        complaintsCount: complaints.length,
        departmentsCount: departments.length,
        note: 'Synthetic demo dataset initialized for Varanasi',
      },
      timestamp: hoursAgo(1),
    },
    {
      _id: '65f000000000000000003002',
      actorId: DEMO_IDS.users.admin,
      actorName: userById[DEMO_IDS.users.admin].name,
      actorRole: 'admin',
      action: 'COMPLAINT_ASSIGNED',
      entityType: 'Complaint',
      entityId: 'ND-VNS-1005',
      metadata: {
        assignedOfficerId: DEMO_IDS.users.officer2,
        severity: 'critical',
      },
      timestamp: hoursAgo(5),
    },
  ];

  return {
    departments,
    users,
    complaints,
    notifications,
    auditLogs,
  };
}
