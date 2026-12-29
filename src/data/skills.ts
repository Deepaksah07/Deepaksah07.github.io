/** Every skill points to work on this page, so visitors can check it. Ids are project ids or `cert:` names. */
export type Skill = { name: string; proof: string[] }

export const skillGroups: { name: string; skills: Skill[] }[] = [
  {
    name: 'Data and machine learning',
    skills: [
      { name: 'Python', proof: ['forecastiq', 'sp500', 'taxing'] },
      { name: 'pandas', proof: ['forecastiq', 'sp500'] },
      { name: 'Time-series forecasting', proof: ['forecastiq', 'sp500'] },
      { name: 'XGBoost and LightGBM', proof: ['forecastiq', 'sp500'] },
      { name: 'Testing against a baseline', proof: ['forecastiq', 'sp500', 'thesis'] },
      { name: 'Tableau', proof: ['taxing', 'cert:deloitte'] },
    ],
  },
  {
    name: 'Software',
    skills: [
      { name: 'React and TypeScript', proof: ['ardore', 'korniza'] },
      { name: 'FastAPI', proof: ['forecastiq', 'sp500'] },
      { name: 'Supabase', proof: ['ardore'] },
      { name: 'WordPress and PHP', proof: ['korniza'] },
      { name: 'Automated tests and CI', proof: ['forecastiq', 'sp500'] },
      { name: 'AI coding agents', proof: ['thesis', 'forecastiq'] },
    ],
  },
  {
    name: 'Business and process',
    skills: [
      { name: 'ArchiMate', proof: ['techtonic', 'cert:adoit'] },
      { name: 'BPMN', proof: ['bpmn'] },
      { name: 'IT audit and COSO', proof: ['shadow-it'] },
      { name: 'Product discovery', proof: ['uninudge'] },
      { name: 'Process improvement', proof: ['agile', 'bpmn'] },
      { name: 'SAP Business Data Cloud', proof: ['cert:sap'] },
    ],
  },
]

export const proofs: { id: string; name: string; href: string }[] = [
  { id: 'forecastiq', name: 'ForecastIQ', href: '#work-forecastiq' },
  { id: 'sp500', name: 'S&P 500 pipeline', href: '#work-sp500' },
  { id: 'taxing', name: 'Taxing what you can see', href: '#work-taxing' },
  { id: 'cert:deloitte', name: 'Deloitte job simulation', href: '#certificates' },
  { id: 'ardore', name: 'Ardore website', href: '#work-ardore' },
  { id: 'korniza', name: 'Korniza Online', href: '#work-korniza' },
  { id: 'thesis', name: 'Master’s thesis', href: '#work-thesis' },
  { id: 'techtonic', name: 'Techtonic AI architecture', href: '#work-techtonic' },
  { id: 'cert:adoit', name: 'ADOIT certificate', href: '#certificates' },
  { id: 'bpmn', name: 'Supply chain processes', href: '#work-bpmn' },
  { id: 'shadow-it', name: 'Auditing shadow IT', href: '#work-shadow-it' },
  { id: 'uninudge', name: 'UniNudge', href: '#work-uninudge' },
  { id: 'agile', name: 'How agile teams adapt', href: '#work-agile' },
  { id: 'cert:sap', name: 'SAP certificate', href: '#certificates' },
]

/** Known tools without public work here. */
export const alsoUsed = 'SQL, Power BI, Excel and Oracle'
