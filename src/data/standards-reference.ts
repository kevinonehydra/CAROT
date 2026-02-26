// Standards requirements mapped to each audit section
// Extracted from: Uptime Tier Standard: Topology, Tier Classifications & Performance,
// Tier Requirements for Power, TIA-942, TIA-942-A, TIA-607-B, TIA-758-B,
// Continuous Cooling, Engine-Generator Ratings, Makeup Water, Next-Gen Resiliency

export interface StandardRequirement {
  id: string;
  standard: 'uptime' | 'tia-942' | 'tia-607-b' | 'tia-758-b';
  title: string;
  requirement: string;
  tierRelevance?: string; // Which tier levels this applies to
  reference: string; // Section/clause reference
}

export interface SectionStandards {
  sectionId: string;
  requirements: StandardRequirement[];
  pdfReferences: { name: string; path: string }[];
}

export const STANDARDS_BY_SECTION: Record<string, SectionStandards> = {
  'site-selection': {
    sectionId: 'site-selection',
    requirements: [
      {
        id: 'ss-1',
        standard: 'tia-942',
        title: 'Site Location Requirements',
        requirement: 'The data center should not be located in a flood plain. Consider proximity to airports, rail lines, highways, and military installations. Avoid sites adjacent to or below sources of water damage.',
        reference: 'TIA-942 §5.3.2',
      },
      {
        id: 'ss-2',
        standard: 'tia-942',
        title: 'Seismic Considerations',
        requirement: 'Data center structures shall be designed to withstand applicable seismic events per local building codes. Equipment mounting and bracing shall be seismically rated.',
        reference: 'TIA-942 §5.3.4.9',
      },
      {
        id: 'ss-3',
        standard: 'uptime',
        title: 'Additional Factors and Exposures',
        requirement: 'Building codes and AHJs; seismic, extreme weather (high winds, tornado); flooding; adjacent property uses; union or other organized labor force; and/or physical security must be considered.',
        reference: 'Uptime Tier Standard §Additional Factors',
      },
      {
        id: 'ss-4',
        standard: 'uptime',
        title: 'Utility Services Independence',
        requirement: 'Services to meet Tier requirements must be fully contained on the data center property and in full control of the data center organization. External utility services are not considered reliable.',
        tierRelevance: 'All Tiers',
        reference: 'Uptime Tier Standard §2.10',
      },
      {
        id: 'ss-5',
        standard: 'uptime',
        title: 'Sustainability & Human Factors',
        requirement: 'Site availability is a combination of design topology and sustainability. 70% or more of all site failures involve people—2/3 management error, 1/3 human error. Site selection must consider lifecycle effectiveness, staffing, training, and maintenance practices.',
        tierRelevance: 'All Tiers',
        reference: 'Tier Classifications Paper §Sustainability',
      },
    ],
    pdfReferences: [
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
      { name: 'Tier Classifications & Performance', path: '/standards/Tier_Classifications_Performance.pdf' },
    ],
  },

  'perimeter': {
    sectionId: 'perimeter',
    requirements: [
      {
        id: 'per-1',
        standard: 'tia-942',
        title: 'Physical Security - Perimeter',
        requirement: 'The facility shall have a clearly defined security perimeter. All external doors, windows, and walls shall be secured. Consider vehicle barriers, fencing, and CCTV coverage of all perimeter access points.',
        reference: 'TIA-942-A §5.3',
      },
      {
        id: 'per-2',
        standard: 'tia-942',
        title: 'Access Control',
        requirement: 'Controlled access points shall be established. Multi-factor authentication recommended for Tier III/IV. Visitor management procedures required.',
        reference: 'TIA-942-A §5.3',
      },
    ],
    pdfReferences: [
      { name: 'TIA-942-A', path: '/standards/TIA-942-A.pdf' },
    ],
  },

  'overall-site': {
    sectionId: 'overall-site',
    requirements: [
      {
        id: 'os-1',
        standard: 'uptime',
        title: 'Tier Rating = Weakest Subsystem',
        requirement: 'The Tier topology rating for an entire site is constrained by the rating of the weakest subsystem that will impact site operation. A site with Tier IV UPS combined with Tier II chilled water yields a Tier II site rating.',
        tierRelevance: 'All Tiers',
        reference: 'Uptime Tier Standard §Introduction',
      },
      {
        id: 'os-2',
        standard: 'uptime',
        title: 'No Fractional Tier Ratings',
        requirement: 'There are no partial or fractional Tier ratings. A site\'s Tier rating is not the average of the ratings for the critical site infrastructure subsystems. The site\'s Tier rating is the lowest of the individual subsystem ratings.',
        reference: 'Uptime Tier Standard §3.6',
      },
      {
        id: 'os-3',
        standard: 'tia-942',
        title: 'Data Center Design Overview',
        requirement: 'The data center shall include dedicated space for IT systems, environmental controls, fire protection, physical security, and telecommunications infrastructure. Relationship to other building spaces must be clearly defined.',
        reference: 'TIA-942 §3',
      },
      {
        id: 'os-4',
        standard: 'uptime',
        title: 'Tier Performance Table',
        requirement: 'Tier I: N capacity, 1 path, no redundancy (99.671%). Tier II: N+1 components, 1 path (99.741%). Tier III: N+1, 1 active + 1 alternate, concurrently maintainable (99.982%). Tier IV: N after any failure, 2 active paths, fault tolerant, compartmentalized (99.995%).',
        tierRelevance: 'All Tiers',
        reference: 'Tier Classifications Paper §Figure 1',
      },
      {
        id: 'os-5',
        standard: 'uptime',
        title: 'Third-Party Certification',
        requirement: 'Self-proclaimed Tier claims are often inaccurate. Independent certification by Uptime Institute validates that what was designed and built matches what the owner intended. At least 5-7 interacting problems are typically required before a downtime failure occurs.',
        tierRelevance: 'All Tiers',
        reference: 'Tier Classifications Paper §Certification',
      },
    ],
    pdfReferences: [
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
      { name: 'Tier Classifications & Performance', path: '/standards/Tier_Classifications_Performance.pdf' },
    ],
  },

  'mv-area': {
    sectionId: 'mv-area',
    requirements: [
      {
        id: 'mv-1',
        standard: 'uptime',
        title: 'Utility Power as Economic Alternative',
        requirement: 'On-site power production systems (e.g., engine generator) are considered the primary power source. The local power utility is an economic alternative. Disruptions to utility power are not considered a failure, but an expected operational condition.',
        tierRelevance: 'All Tiers',
        reference: 'Uptime Tier Standard §2.5',
      },
      {
        id: 'mv-2',
        standard: 'tia-942',
        title: 'Electrical Design - Power',
        requirement: 'The computer room electrical design shall address power requirements including UPS, standby power, and power distribution. Separate electrical panels for critical and non-critical loads.',
        reference: 'TIA-942 §5.3.6',
      },
      {
        id: 'mv-3',
        standard: 'uptime',
        title: 'Distribution Paths',
        requirement: 'Tier I/II: 1 distribution path. Tier III: 1 active + 1 alternate path. Tier IV: 2 simultaneously active paths. Electrical power backbone from generator output to UPS input and mechanical equipment power.',
        tierRelevance: 'Tier I-IV',
        reference: 'Uptime Tier Standard §2.9 Table 1',
      },
      {
        id: 'mv-4',
        standard: 'uptime',
        title: 'Onsite Power as Primary Source',
        requirement: 'Onsite power generation is the only source of truly reliable power—completely within the span of control of the organization with no conflicting business goals. Disruptions to utility power are not considered a failure but an anticipated operational condition.',
        tierRelevance: 'All Tiers',
        reference: 'Tier Requirements for Power §Predictable Performance',
      },
      {
        id: 'mv-5',
        standard: 'uptime',
        title: 'Trading Cost vs Reliability',
        requirement: 'Most Tier compliant data centers use public utility for economic reasons. Tier compliance assures the data center meets requirements for reliable power and cooling regardless of external utility status. Must be capable of operating indefinitely when outside utility is unavailable.',
        tierRelevance: 'All Tiers',
        reference: 'Tier Requirements for Power §Trading off Cost vs Reliability',
      },
    ],
    pdfReferences: [
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
      { name: 'Tier Requirements for Power', path: '/standards/Tier_Requirements_Power.pdf' },
    ],
  },

  'transformer': {
    sectionId: 'transformer',
    requirements: [
      {
        id: 'tx-1',
        standard: 'uptime',
        title: 'Concurrent Maintainability',
        requirement: 'For Tier III+: Each and every capacity component and element in the distribution paths can be removed from service on a planned basis without impacting any of the critical environment.',
        tierRelevance: 'Tier III/IV',
        reference: 'Uptime Tier Standard §2.3.2',
      },
      {
        id: 'tx-2',
        standard: 'uptime',
        title: 'Fault Tolerance',
        requirement: 'For Tier IV: A single failure of any capacity system, capacity component, or distribution element will not impact the critical environment. Complementary systems must be physically isolated (Compartmentalized).',
        tierRelevance: 'Tier IV',
        reference: 'Uptime Tier Standard §2.4.1',
      },
    ],
    pdfReferences: [
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
    ],
  },

  'avr': {
    sectionId: 'avr',
    requirements: [
      {
        id: 'avr-1',
        standard: 'uptime',
        title: 'Power Quality',
        requirement: 'UPS to filter power spikes, sags, and momentary outages is required at all Tier levels. Redundant UPS modules required for Tier II+.',
        tierRelevance: 'All Tiers',
        reference: 'Uptime Tier Standard §2.1.1',
      },
    ],
    pdfReferences: [
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
    ],
  },

  'generator': {
    sectionId: 'generator',
    requirements: [
      {
        id: 'gen-1',
        standard: 'uptime',
        title: 'No Runtime Limitation (Tier III/IV)',
        requirement: 'Engine generators for Tier III and IV sites shall not have a limitation on consecutive hours of operation when loaded to \'N\' demand. Generators with runtime limits are only appropriate for Tier I or II.',
        tierRelevance: 'Tier III/IV',
        reference: 'Uptime Tier Standard §2.5.2',
      },
      {
        id: 'gen-2',
        standard: 'uptime',
        title: 'ISO 8528-1 Ratings',
        requirement: 'Continuous-rated: unlimited hours at rated kW. Prime-rated: must be derated to 70% (or manufacturer\'s stated unlimited capacity) for Tier III/IV. Standby-rated: annual run-hour limitation, not suitable for Tier III/IV at full rating.',
        tierRelevance: 'All Tiers',
        reference: 'Uptime Tier Standard §3.3 / Engine-Generator Ratings Paper',
      },
      {
        id: 'gen-3',
        standard: 'uptime',
        title: 'Automatic Start and Load Assumption',
        requirement: 'On-site power production systems must automatically start and assume load upon loss of utility. All critical equipment not backed up by UPS must autonomously restart after power is restored.',
        tierRelevance: 'All Tiers',
        reference: 'Uptime Tier Standard §2.5',
      },
      {
        id: 'gen-4',
        standard: 'uptime',
        title: 'On-Site Fuel Storage',
        requirement: '12 hours of on-site fuel storage required for all Tier levels. For Tier I/II: \'N\' capacity. For Tier III/IV: \'N\' capacity with concurrent maintainability of fuel system.',
        tierRelevance: 'All Tiers',
        reference: 'Uptime Tier Standard §2.1-2.4',
      },
      {
        id: 'gen-5',
        standard: 'uptime',
        title: 'Concurrently Maintainable on Generator Power',
        requirement: 'A Tier III or IV engine-generator system, along with its power paths and other supporting elements, shall meet the Concurrently Maintainable and/or Fault Tolerant performance confirmation tests while carrying the site on engine-generator power.',
        tierRelevance: 'Tier III/IV',
        reference: 'Uptime Tier Standard §2.5.1',
      },
      {
        id: 'gen-6',
        standard: 'uptime',
        title: 'Autonomous Fail-Over Required',
        requirement: 'Tier certified data centers can combine onsite reliable power with more economical utility power for cost-efficiency, but must provide autonomous fail-over. Generator systems must automatically start and assume load without human intervention.',
        tierRelevance: 'All Tiers',
        reference: 'Tier Requirements for Power §Situation',
      },
    ],
    pdfReferences: [
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
      { name: 'Engine-Generator Ratings 2023', path: '/standards/Engine_Generator_Ratings_2023.pdf' },
      { name: 'Engine-Generator Ratings 2017', path: '/standards/Engine_Generator_Ratings_2017.pdf' },
      { name: 'Tier Requirements for Power', path: '/standards/Tier_Requirements_Power.pdf' },
    ],
  },

  'fuel': {
    sectionId: 'fuel',
    requirements: [
      {
        id: 'fuel-1',
        standard: 'uptime',
        title: 'Fuel Storage Duration',
        requirement: '12 hours of on-site fuel storage for \'N\' capacity is required at all Tier levels.',
        tierRelevance: 'All Tiers',
        reference: 'Uptime Tier Standard §2.1-2.4',
      },
      {
        id: 'fuel-2',
        standard: 'uptime',
        title: 'Fuel System Maintainability',
        requirement: 'For Tier III/IV: Fuel storage and delivery systems must be concurrently maintainable. Tier IV additionally requires fault tolerance and compartmentalization of fuel systems.',
        tierRelevance: 'Tier III/IV',
        reference: 'Uptime Tier Standard §2.3-2.4',
      },
    ],
    pdfReferences: [
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
    ],
  },

  'mep-water': {
    sectionId: 'mep-water',
    requirements: [
      {
        id: 'mw-1',
        standard: 'uptime',
        title: 'Makeup Water Storage',
        requirement: 'For all Tier sites using evaporative cooling, on-site backup makeup water storage is required for 12 hours. For Tier III/IV: makeup water system must also be Concurrently Maintainable and Fault Tolerant to the point of delivery.',
        tierRelevance: 'All Tiers (if evaporative cooling)',
        reference: 'Uptime Tier Standard §2.8 / Makeup Water Paper',
      },
    ],
    pdfReferences: [
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
      { name: 'Makeup Water', path: '/standards/Makeup_Water.pdf' },
    ],
  },

  'fire-water': {
    sectionId: 'fire-water',
    requirements: [
      {
        id: 'fw-1',
        standard: 'tia-942',
        title: 'Fire Protection',
        requirement: 'Fire protection systems shall comply with applicable codes (NFPA). Pre-action or clean agent suppression recommended for computer rooms. Water-based systems must include leak detection.',
        reference: 'TIA-942 §5.3.7',
      },
      {
        id: 'fw-2',
        standard: 'tia-942',
        title: 'Water Infiltration Protection',
        requirement: 'Computer rooms shall be protected from water infiltration. Water detection sensors shall be installed under raised floors and near any water source.',
        reference: 'TIA-942 §5.3.8',
      },
    ],
    pdfReferences: [
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
    ],
  },

  'water-treatment': {
    sectionId: 'water-treatment',
    requirements: [
      {
        id: 'wt-1',
        standard: 'uptime',
        title: 'Water Treatment for Cooling',
        requirement: 'Water treatment systems must maintain water quality for cooling systems. Chemical treatment and monitoring required to prevent scaling, corrosion, and biological growth.',
        reference: 'Uptime Best Practice',
      },
    ],
    pdfReferences: [
      { name: 'Makeup Water', path: '/standards/Makeup_Water.pdf' },
    ],
  },

  'outdoor-cooling': {
    sectionId: 'outdoor-cooling',
    requirements: [
      {
        id: 'oc-1',
        standard: 'uptime',
        title: 'Ambient Temperature Design Points',
        requirement: 'Equipment capacity shall be determined at Extreme Annual Design Conditions (n=20 years for both DB and WB temperatures from ASHRAE Handbook). Systems must fully operate at extreme minimum temperatures as well.',
        tierRelevance: 'All Tiers',
        reference: 'Uptime Tier Standard §2.6',
      },
      {
        id: 'oc-2',
        standard: 'uptime',
        title: 'Cooling Redundancy',
        requirement: 'Tier I: N capacity. Tier II+: N+1 redundant cooling components. Tier III+: Concurrently maintainable cooling paths. Tier IV: Fault tolerant with continuous cooling.',
        tierRelevance: 'All Tiers',
        reference: 'Uptime Tier Standard §2.1-2.4',
      },
      {
        id: 'oc-3',
        standard: 'uptime',
        title: 'Continuous Cooling (Tier IV)',
        requirement: 'Continuous Cooling provides a stable environment within ASHRAE max temperature change limits (5°C in 15 min, 20°C in 1 hour). Required for Tier IV; recommended at densities >4kW per rack regardless of Tier.',
        tierRelevance: 'Tier IV (recommended all)',
        reference: 'Continuous Cooling Paper',
      },
    ],
    pdfReferences: [
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
      { name: 'Continuous Cooling', path: '/standards/Continuous_Cooling.pdf' },
    ],
  },

  'condenser-dx': {
    sectionId: 'condenser-dx',
    requirements: [
      {
        id: 'dx-1',
        standard: 'uptime',
        title: 'DX System Ambient Derating',
        requirement: 'Many manufacturers provide selection tables based on 95°F/35°C ambient. Capacities must be adjusted downward when temperatures exceed this. Minimum operating temperatures must also be considered.',
        reference: 'Uptime Tier Standard §3.2',
      },
    ],
    pdfReferences: [
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
    ],
  },

  'main-reception': {
    sectionId: 'main-reception',
    requirements: [
      {
        id: 'mr-1',
        standard: 'tia-942',
        title: 'Security and Access',
        requirement: 'Multi-layered security approach. Reception areas shall control access to critical spaces. Visitor logging and escort procedures required.',
        reference: 'TIA-942-A §5.3',
      },
    ],
    pdfReferences: [
      { name: 'TIA-942-A', path: '/standards/TIA-942-A.pdf' },
    ],
  },

  'passage-ways': {
    sectionId: 'passage-ways',
    requirements: [
      {
        id: 'pw-1',
        standard: 'tia-942',
        title: 'Corridor and Pathway Requirements',
        requirement: 'Pathways shall accommodate equipment delivery. Minimum door widths of 1m (42in) for computer room. Corridors to accommodate largest planned equipment. Fire barriers at zone transitions.',
        reference: 'TIA-942 §5.3.4.6 / §7',
      },
    ],
    pdfReferences: [
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
    ],
  },

  'data-halls': {
    sectionId: 'data-halls',
    requirements: [
      {
        id: 'dh-1',
        standard: 'tia-942',
        title: 'Computer Room Requirements',
        requirement: 'Dedicated space for IT systems. Minimum ceiling height 2.6m (8.5ft). Raised floor recommended with minimum 300mm (12in) clearance. Floor loading capacity of 12kPa (250 lbf/ft²) minimum.',
        reference: 'TIA-942 §5.3.4',
      },
      {
        id: 'dh-2',
        standard: 'tia-942',
        title: 'Environmental Control',
        requirement: 'HVAC for continuous operation: 20-25°C (68-77°F), 40-55% RH. Contaminants per ASHRAE guidelines. Positive pressure relative to adjacent spaces.',
        reference: 'TIA-942 §5.3.5',
      },
      {
        id: 'dh-3',
        standard: 'tia-942',
        title: 'Hot/Cold Aisle Configuration',
        requirement: 'Equipment racks shall be arranged in alternating hot and cold aisles. Cold aisles face perforated floor tiles (raised floor) or cooling units.',
        reference: 'TIA-942 §5.11.2',
      },
      {
        id: 'dh-4',
        standard: 'uptime',
        title: 'Dual Power for IT Equipment',
        requirement: 'Tier III/IV: All IT equipment is dual powered and installed properly to be compatible with the topology. Transfer devices (point-of-use switches) must be incorporated for equipment that doesn\'t meet this requirement.',
        tierRelevance: 'Tier III/IV',
        reference: 'Uptime Tier Standard §2.3.1 / §2.4.1',
      },
    ],
    pdfReferences: [
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
    ],
  },

  'data-hall-mechanical': {
    sectionId: 'data-hall-mechanical',
    requirements: [
      {
        id: 'dhm-1',
        standard: 'uptime',
        title: 'Mechanical Distribution Path',
        requirement: 'The mechanical distribution path is the path for moving heat from the critical space to the outdoor environment (chilled water piping, condenser water piping, refrigerant piping, etc.). Tier III requires concurrently maintainable paths.',
        tierRelevance: 'Tier III/IV',
        reference: 'Uptime Tier Standard §2.3.1',
      },
      {
        id: 'dhm-2',
        standard: 'tia-942',
        title: 'HVAC Standby Operation',
        requirement: 'Standby cooling must be available to maintain environmental conditions. N+1 CRAC/CRAH units recommended for Tier II+.',
        reference: 'TIA-942 §5.3.5.2',
      },
    ],
    pdfReferences: [
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
    ],
  },

  'mmr': {
    sectionId: 'mmr',
    requirements: [
      {
        id: 'mmr-1',
        standard: 'tia-942',
        title: 'Main Distribution Area / Entrance Room',
        requirement: 'Entrance rooms shall house incoming cabling and demarcation points. Dedicated space, climate controlled. For Tier III+: redundant entrance rooms with diverse pathways.',
        reference: 'TIA-942 §5.4 / §5.5',
      },
      {
        id: 'mmr-2',
        standard: 'uptime',
        title: 'Communications Demarcation',
        requirement: 'Equipment supporting communication demarcation points must be provided with cooling and power according to the Tier objective. For Tier IV, must meet Compartmentalization requirements.',
        tierRelevance: 'All Tiers',
        reference: 'Uptime Tier Standard §2.7',
      },
      {
        id: 'mmr-3',
        standard: 'tia-607-b',
        title: 'Bonding and Grounding',
        requirement: 'Telecommunications Bonding Infrastructure (TBI) required per TIA-607-B. TMGB (Telecommunications Main Grounding Busbar) connected to building grounding electrode system. TGB in each telecom room.',
        reference: 'TIA-607-B §6',
      },
    ],
    pdfReferences: [
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
      { name: 'TIA-607-B', path: '/standards/TIA-607-B.pdf' },
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
    ],
  },

  'delivery': {
    sectionId: 'delivery',
    requirements: [
      {
        id: 'del-1',
        standard: 'tia-942',
        title: 'Equipment Delivery Path',
        requirement: 'Delivery path must accommodate the largest planned equipment. Loading dock should not compromise security perimeter. Staging area adjacent to delivery for equipment inspection.',
        reference: 'TIA-942 §5.3.4',
      },
    ],
    pdfReferences: [
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
    ],
  },

  'staging': {
    sectionId: 'staging',
    requirements: [
      {
        id: 'stg-1',
        standard: 'tia-942',
        title: 'Staging and Storage',
        requirement: 'Staging area for equipment receipt, unpacking, burn-in testing, and configuration before deployment. Climate-controlled recommended. Should not share space with critical infrastructure.',
        reference: 'TIA-942 §5.10',
      },
    ],
    pdfReferences: [
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
    ],
  },

  'noc': {
    sectionId: 'noc',
    requirements: [
      {
        id: 'noc-1',
        standard: 'tia-942',
        title: 'Operations Center',
        requirement: 'NOC shall provide visibility into all critical systems. BMS/DCIM integration for monitoring power, cooling, environmental, and security systems. 24/7 staffing recommended for Tier III/IV.',
        tierRelevance: 'Tier III/IV',
        reference: 'TIA-942 §5.10 / Uptime Operational Sustainability',
      },
    ],
    pdfReferences: [
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
    ],
  },

  'soc': {
    sectionId: 'soc',
    requirements: [
      {
        id: 'soc-1',
        standard: 'tia-942',
        title: 'Security Operations',
        requirement: 'SOC shall monitor all physical security systems including CCTV, access control, intrusion detection. 90-day minimum recording retention for CCTV. Separate from NOC recommended.',
        reference: 'TIA-942-A §5.3',
      },
    ],
    pdfReferences: [
      { name: 'TIA-942-A', path: '/standards/TIA-942-A.pdf' },
    ],
  },

  'power-distribution': {
    sectionId: 'power-distribution',
    requirements: [
      {
        id: 'pd-1',
        standard: 'uptime',
        title: 'Critical Power Distribution',
        requirement: 'Tier I/II: 1 distribution path. Tier III: 2 simultaneously active critical power distribution paths. Tier IV: 2 simultaneously active paths with fault tolerance.',
        tierRelevance: 'All Tiers',
        reference: 'Uptime Tier Standard §2.9 Table 1',
      },
      {
        id: 'pd-2',
        standard: 'tia-942',
        title: 'Electrical Design',
        requirement: 'Separate electrical panels for critical and non-critical loads. Metering and monitoring at all distribution levels. Emergency Power Off (EPO) per code requirements.',
        reference: 'TIA-942 §5.3.6',
      },
      {
        id: 'pd-3',
        standard: 'tia-607-b',
        title: 'Bonding and Grounding for Power Distribution',
        requirement: 'All power distribution equipment shall be bonded per TIA-607-B. Equipment bonding conductor (EBC) required. Bonding between telecommunications and electrical grounding systems.',
        reference: 'TIA-607-B §6-7',
      },
      {
        id: 'pd-4',
        standard: 'uptime',
        title: 'Dual Power for Fault Tolerance',
        requirement: 'Tier IV requires all computer hardware to have dual power inputs per Uptime Fault Tolerant Power Compliance Specifications. Point-of-use switches required for equipment without dual inputs. Majority of electrical failures occur between UPS and computer equipment.',
        tierRelevance: 'Tier IV',
        reference: 'Tier Classifications Paper §Tier IV',
      },
      {
        id: 'pd-5',
        standard: 'uptime',
        title: 'Compartmentalization Required',
        requirement: 'Complementary systems and distribution paths must be physically separated (compartmentalized) to prevent any single event from impacting both systems or paths simultaneously. Fire suppression activation or EPO may still cause disruption.',
        tierRelevance: 'Tier IV',
        reference: 'Tier Classifications Paper §Tier IV',
      },
    ],
    pdfReferences: [
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
      { name: 'TIA-607-B', path: '/standards/TIA-607-B.pdf' },
      { name: 'Tier Classifications & Performance', path: '/standards/Tier_Classifications_Performance.pdf' },
      { name: 'Tier Requirements for Power', path: '/standards/Tier_Requirements_Power.pdf' },
    ],
  },

  'ups-rectifier': {
    sectionId: 'ups-rectifier',
    requirements: [
      {
        id: 'ups-1',
        standard: 'uptime',
        title: 'UPS Redundancy Requirements',
        requirement: 'Tier I: N (non-redundant). Tier II: N+1 redundant UPS modules. Tier III: N+1 with concurrently maintainable distribution. Tier IV: 2N or 2(N+1) with fault tolerance.',
        tierRelevance: 'All Tiers',
        reference: 'Uptime Tier Standard §2.1-2.4',
      },
      {
        id: 'ups-2',
        standard: 'uptime',
        title: 'UPS as Power Filter',
        requirement: 'UPS to filter power spikes, sags, and momentary outages is a fundamental requirement at all Tier levels. Dedicated cooling equipment required for UPS rooms.',
        tierRelevance: 'All Tiers',
        reference: 'Uptime Tier Standard §2.1.1',
      },
    ],
    pdfReferences: [
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
    ],
  },

  'battery': {
    sectionId: 'battery',
    requirements: [
      {
        id: 'bat-1',
        standard: 'tia-942',
        title: 'Battery Room Requirements',
        requirement: 'Battery rooms shall have proper ventilation for hydrogen gas dissipation. Temperature monitoring required (battery life degrades above 25°C). Spill containment required for wet cell batteries. Eye wash station accessible.',
        reference: 'TIA-942 §5.3.5.4',
      },
      {
        id: 'bat-2',
        standard: 'uptime',
        title: 'Energy Storage Redundancy',
        requirement: 'Battery/energy storage systems must match the Tier redundancy of the UPS system they support. Runtime must bridge from utility loss to generator power stabilization.',
        tierRelevance: 'All Tiers',
        reference: 'Uptime Tier Standard §2.1-2.4',
      },
    ],
    pdfReferences: [
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
      { name: 'Uptime Tier Standard', path: '/standards/Uptime_Tier_Standard_Topology.pdf' },
    ],
  },

  'pre-action': {
    sectionId: 'pre-action',
    requirements: [
      {
        id: 'pa-1',
        standard: 'tia-942',
        title: 'Fire Detection and Suppression',
        requirement: 'VESDA or equivalent very early smoke detection recommended. Pre-action sprinkler or clean agent (FM-200, Novec 1230) systems for IT spaces. Double interlock pre-action systems to prevent accidental discharge.',
        reference: 'TIA-942 §5.3.7',
      },
      {
        id: 'pa-2',
        standard: 'tia-942',
        title: 'Fire Zones and Compartmentalization',
        requirement: 'Fire-rated walls and doors between zones. Penetration seals at all cable/pipe penetrations through fire barriers. Fire suppression zones shall align with electrical/mechanical zones.',
        reference: 'TIA-942 §5.3.7',
      },
    ],
    pdfReferences: [
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
    ],
  },

  'fire-pump': {
    sectionId: 'fire-pump',
    requirements: [
      {
        id: 'fp-1',
        standard: 'tia-942',
        title: 'Fire Pump Requirements',
        requirement: 'Fire pump house must comply with NFPA 20. Redundant fire pumps recommended. Diesel or electric driven with automatic transfer. Regular testing and maintenance records required.',
        reference: 'TIA-942 §5.3.7 / NFPA 20',
      },
    ],
    pdfReferences: [
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
    ],
  },

  'fire-cylinder': {
    sectionId: 'fire-cylinder',
    requirements: [
      {
        id: 'fc-1',
        standard: 'tia-942',
        title: 'Clean Agent Suppression Storage',
        requirement: 'Gas cylinder rooms shall be climate controlled. Cylinders must be within weight/pressure certification dates. Reserve supply recommended. Agent quantity calculations must match protected volume.',
        reference: 'TIA-942 §5.3.7 / NFPA 2001',
      },
    ],
    pdfReferences: [
      { name: 'TIA-942', path: '/standards/TIA-942.pdf' },
    ],
  },
};

// Tier summary for quick reference
export const TIER_SUMMARY = {
  'Tier I': {
    name: 'Basic Site Infrastructure',
    capacity: 'N (non-redundant)',
    distribution: '1 path',
    maintainability: 'Full shutdown required for maintenance',
    availability: '99.671%',
    annualDowntime: '28.8 hours',
  },
  'Tier II': {
    name: 'Redundant Capacity Components',
    capacity: 'N+1',
    distribution: '1 path',
    maintainability: 'Components removable, path shutdown required',
    availability: '99.741%',
    annualDowntime: '22.7 hours',
  },
  'Tier III': {
    name: 'Concurrently Maintainable',
    capacity: 'N+1',
    distribution: '1 active + 1 alternate',
    maintainability: 'No shutdown for planned maintenance',
    availability: '99.982%',
    annualDowntime: '1.6 hours',
  },
  'Tier IV': {
    name: 'Fault Tolerant',
    capacity: 'N after any failure',
    distribution: '2 simultaneously active',
    maintainability: 'No impact from single failure or planned maintenance',
    availability: '99.995%',
    annualDowntime: '0.4 hours',
    additionalRequirements: ['Compartmentalization', 'Continuous Cooling', 'Autonomous Response'],
  },
};
