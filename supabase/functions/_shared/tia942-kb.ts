export const TIA942_KB = `
Here is the clean, compact, and structured markdown knowledge base based on the TIA-942-B text provided.

## SITE SELECTION RULES (Annex E + Architectural Site Table)

This section outlines site selection criteria, including hard disqualifiers for high-availability data centers and specific requirements for each Rated level.

- **General Site Disqualifiers (Annex E.6)**: For high-reliability data centers, the site should NOT be located:
    - In a recognized flood plain, near an earthquake fault, on a hill with slide risk, or downstream from a dam/water tower.
    - In the direct flight path of any airport.
    - Within 0.4 km (¼ mile) of a chemical plant, landfill, river, coastline, or dam.
    - Within 0.8 km (½ mile) of a military base.
    - Within 1.6 km (1 mile) of a nuclear, munitions, or defense plant.
    - Adjacent to a foreign embassy.
    - In a high-crime area.

- **Specific Site Requirements by Rated Level (Table 12)**:
    - **Flood Plain Proximity**:
        - **Rated-1/2**: Not specified.
        - **Rated-3**: Must not be within a 100-year flood hazard area.
        - **Rated-4**: Must be > 91 m (300 ft) from a 100-year flood hazard area.
    - **Elevation**: Recommended to be below 3050 m (10,000 ft) to ensure cooling efficiency (Annex E.1).
    - **Basements**: No critical electronic, mechanical, or electrical equipment should be located in basement levels (Annex E.2).
    - **Proximity to Major Airports**:
        - **Rated-1/2**: Not specified.
        - **Rated-3**: > 1.6 km (1 mile).
        - **Rated-4**: > 8 km (5 miles).
    - **Proximity to Highways/Rail Lines**:
        - **Rated-1/2**: Not specified.
        - **Rated-3**: > 91 m (300 ft).
        - **Rated-4**: > 0.8 km (1/2 mile).
    - **Proximity to Waterways (Coastal/Inland)**:
        - **Rated-1/2**: Not specified.
        - **Rated-3**: > 91 m (300 ft).
        - **Rated-4**: > 0.8 km (1/2 mile).
    - **Parking Garage**: The computer room should not be in close proximity to a parking garage (Annex E.6).
    - **Fuel Storage**: Site must comply with zoning ordinances for fuel storage and generator operation (Annex E.1).

---

## RATED REQUIREMENTS BY SUBSYSTEM

### Telecommunications (T1-T4)

| Requirement                               | Rated-1 (T1)       | Rated-2 (T2)                      | Rated-3 (T3)                           | Rated-4 (T4)                                      |
| :---------------------------------------- | :----------------- | :-------------------------------- | :------------------------------------- | :------------------------------------------------ |
| **Overall Principle**                     | Basic / Single Path| Redundant Components              | Concurrently Maintainable              | Fault Tolerant                                    |
| **Access Provider Entrances**             | 1 required         | 2 diverse entrances               | 2 diverse entrances                    | 2 diverse entrances                               |
| **Diverse Path Separation**               | N/A                | N/A                               | Min 20 m (66 ft) separation            | Min 20 m (66 ft) separation                       |
| **Access Providers**                      | No requirement     | No requirement                    | Min 2 (from different Central Offices) | Min 2 (from different Central Offices)            |
| **Entrance Rooms (ER)**                   | 1 required         | 1 required                        | 2 redundant ERs (min 20m apart)        | 2 redundant ERs (min 20m apart)                   |
| **Main Distribution Areas (MDA)**         | 1 required         | 1 required                        | 1 required (2 recommended)             | 2 redundant MDAs (min 20m apart)                  |
| **Backbone Cabling & Pathways**           | Single path        | Single path                       | Redundant, diversely routed paths      | Redundant, diversely routed paths                 |
| **Redundant Routers/Switches**            | Not required       | Redundant components (power/proc) | Redundant equipment with uplinks       | Redundant equipment w/ auto-failover              |
| **Location of Redundant Equipment**       | N/A                | N/A                               | N/A (Can be in same space)             | Distributed between redundant spaces (ERs, MDAs)  |
| **Patch Cord Labeling (both ends)**       | Not required       | Yes                               | Yes                                    | Yes                                               |
| **Cabling Documentation (per 606-C)**     | Not required       | Not required                      | Yes                                    | Yes                                               |

### Architectural (A1-A4)

| Requirement                                   | Rated-1 (A1)                   | Rated-2 (A2)                    | Rated-3 (A3)                             | Rated-4 (A4)                                  |
| :-------------------------------------------- | :----------------------------- | :------------------------------ | :--------------------------------------- | :-------------------------------------------- |
| **Overall Principle**                         | No special protection          | Minimal physical protection     | Protected against many physical events   | Protected against all likely physical events  |
| **Building Construction Type (IBC)**          | No restriction                 | No restriction                  | Type IIA, IIIA, or VA                    | Type IA or IB                                 |
| **Compartmentalization of Critical Systems**  | Not required                   | Not required                    | Preferred (separate Elec/Mech/Teleco)    | Required (separate Elec/Mech/Teleco)          |
| **Computer Room Fire Separation Wall**        | Code allowable                 | Code allowable                  | 1 hour minimum                           | 2 hours minimum                               |
| **Generator/Fuel Area Fire Separation**       | No requirement                 | No requirement                  | 2 hours if inside building               | 2 hours if inside building                    |
| **UPS/Battery Room Fire Separation**          | Code allowable                 | Code allowable                  | 1 hour minimum                           | 2 hours minimum                               |
| **Computer Room Exterior Windows**            | Allowed (min code rating)      | Allowed (min code rating)       | Not allowed                              | Not allowed                                   |
| **Seismic Design Category (SDC)**             | Per local code                 | Per local code                  | Per local code (SDC C-F use I=1.5)       | SDC-C or higher (I=1.5)                       |
| **Importance Factor (Seismic)**               | I=1                            | I=1.5                           | I=1.5                                    | I=1.5                                         |
| **Physical Security Staffing**                | None                           | Business hours                  | 24/7 on-site                             | 24/7 on-site with spare personnel             |
| **Access Control (Computer Room)**            | Industrial lock                | Card/biometric + alarm          | Card/biometric + alarm                   | Single person interlock/portal                |
| **CCTV Monitoring (Restricted Areas)**        | Not required                   | Not required                    | Yes, digital recording                   | Yes, digital recording                        |
| **Floor Loading (Live Load)**                 | 7.2 kPa (150 lbf/ft²)          | 8.4 kPa (175 lbf/ft²)           | 12 kPa (250 lbf/ft²)                     | 12 kPa (250 lbf/ft²)                          |

### Electrical (E1-E4)

| Requirement                       | Rated-1 (E1)                            | Rated-2 (E2)                            | Rated-3 (E3)                                 | Rated-4 (E4)                                  |
| :-------------------------------- | :-------------------------------------- | :-------------------------------------- | :------------------------------------------- | :-------------------------------------------- |
| **Overall Principle**             | Basic / Single Path                     | Redundant Components                    | Concurrently Maintainable                    | Fault Tolerant                                |
| **Concurrent Maintenance**        | Not required                            | No                              | Yes                                          | Yes                                         |
| **Fault Tolerance**               | Not required                            | Not required                            | Not required                                 | Yes (automated response                       |
| **Utility Feeds**                 | Single                                  | Single                                  | Min 2 (1 active, 1 standby); Same substation OK | Min 2 (both active); Different substations      |
| **Generator**                     | Optional (single unit, N if present)    | Required (N capacity for DC loads)      | Required (N+1)                               | Required (2N / two separate N systems)        |
| **Generator Fuel On-site**        | N/A (or belly tank)                     | 24 hours                                | 72 hours                                     | 96 hours                                      |
| **UPS System Redundancy**         | N (Single or parallel for capacity)     | N+1 (equipment level, single path)      | N+1 (path level, one active/one standby)     | 2N / N+N (two active paths)                   |
| **UPS Maintenance Bypass**        | Part of UPS module                      | Non-dedicated external bypass feeder    | Dedicated external bypass feeder             | Dedicated external bypass feeder              |
| **Distribution Path to IT Load**  | Single path                             | Single path                             | Dual path (A/B)                              | Dual path (A/B)                               |
| **Compartmentalization of Paths** | Not required                            | Not required                            | Yes, for concurrent maintenance              | Yes, to isolate catastrophic failure          |
| **Battery Monitoring**            | Not required                            | Not required                            | String level (by UPS)                        | String level (by UPS) or cell/jar level       |
| **Commissioning Level**           | Not required                            | Component level                         | System level                                 | Integrated system (incl. full outage test)    |

### Mechanical (M1-M4)

| Requirement                          | Rated-1 (M1)                             | Rated-2 (M2)                                  | Rated-3 (M3)                                  | Rated-4 (M4)                                  |
| :----------------------------------- | :--------------------------------------- | :-------------------------------------------- | :-------------------------------------------- | :-------------------------------------------- |
| **Overall Principle**                | Basic / Single Path                      | Redundant Components                            | Concurrently Maintainable                       | Fault Tolerant                                |
| **Cooling Redundancy**               | N (No redundancy)                        | N+1 CRAC/CRAH *units*                         | N+1 *system* (units, pumps, chillers, piping) | 2N or N+1 on each of 2 paths; Fault Tolerant  |
| **Piping System (Water-based)**      | Single path                              | Single path                                   | Dual path or other method for maintenance     | Dual path or other method for fault tolerance |
| **Electrical Service to Mech Equip** | Single path                              | Single path                                   | N+1 (allows maintenance of one power source)  | 2N (allows failure of one power source)       |
| **Powered by Generator**             | Optional                                 | Yes                                           | Yes                                           | Yes                                           |
| **Onsite Makeup Water (Water-cooled)** | Single source, no storage              | Single source + storage                       | Dual sources or 1 source + storage            | Dual sources or 1 source + storage            |
| **Makeup Water Storage Duration**    | N/A                                      | = generator fuel duration                     | = generator fuel duration                     | = generator fuel duration                     |
| **Fuel System (Pumps/Piping)**       | Single pump/pipe                         | Multiple pumps, single pipe                   | Designed for concurrent maintainability       | Designed for fault tolerance                  |
| **Sprinkler System (where req'd)**   | Standard system                          | Pre-action                                    | Pre-action                                    | Pre-action                                    |
| **Early Warning Smoke Detection**    | Not required                             | Yes                                           | Yes                                           | Yes                                           |
| **Water Leak Detection System**      | Not required                             | Yes                                           | Yes                                           | Yes                                           |
| **Plumbing in Computer Room**        | Permitted, not recommended               | Permitted, not recommended                    | Not permitted                                 | Not permitted                                 |`;
