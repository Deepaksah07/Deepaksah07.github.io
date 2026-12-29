export const AREAS = ['Machine learning', 'Data and BI', 'Web development', 'Product', 'Enterprise and process', 'Research'] as const
export type Area = (typeof AREAS)[number]

export type Shot = { src: string; alt: string; caption: string; width: number; height: number }

export type Project = {
  id: string
  title: string
  /** The first area is shown on the card; all of them work in the filter. */
  areas: Area[]
  /** Says plainly whether this was personal, paid or university work. */
  kind: string
  year: string
  summary: string
  problem: string
  work: string[]
  role: string
  results: string[]
  /** One verified number for the large card. */
  figure?: { value: string; text: string }
  tools: string[]
  links?: { label: string; href: string }[]
  /** Workflow or architecture, drawn as connected steps. */
  flow?: { title: string; steps: { name: string; text: string }[] }
  gallery?: Shot[]
  note?: string
}

const wide = (src: string, caption: string, alt: string, width = 1440, height = 900): Shot => ({ src, caption, alt, width, height })
const phone = (src: string, caption: string, alt: string, height = 1236): Shot => ({ src, caption, alt, width: 560, height })

export const projects: Project[] = [
  {
    id: 'forecastiq',
    title: 'ForecastIQ',
    areas: ['Machine learning', 'Web development', 'Data and BI'],
    kind: 'Personal project',
    year: '2026',
    summary: 'Upload a table with dates and numbers, get a forecast, and see how far you can trust it.',
    problem: 'Most forecasting tools draw one confident line. They rarely say how the model did on data it had not seen, or whether a simple guess would have done better.',
    work: [
      'Finds the date and value columns and cleans the series',
      'Trains ARIMA, Prophet, XGBoost and an LSTM, then scores each on held-out data',
      'Blends the models by their scores and compares the blend with a simple baseline',
      'Explains the result in plain words, with an optional summary by the Claude API',
    ],
    role: 'Solo project, from the model pipeline and the interface to tests and deployment.',
    results: [
      'On airline passengers, the blend missed by 13.6% on average and the baseline by 23.1%',
      'On S&P 500 prices it did not beat the baseline, and the app says so',
      '24 automated tests run on every change',
    ],
    figure: { value: '13.6%', text: 'average miss on airline passengers. Repeating the last value misses by 23.1%.' },
    tools: ['Python', 'FastAPI', 'pandas', 'statsmodels', 'Prophet', 'XGBoost', 'TensorFlow', 'Plotly', 'Claude API', 'Docker', 'GitHub Actions'],
    flow: {
      title: 'How a file becomes a forecast',
      steps: [
        { name: 'Upload', text: 'Any CSV file' },
        { name: 'Clean', text: 'Find dates and values, fill gaps' },
        { name: 'Train', text: 'ARIMA, Prophet, XGBoost, LSTM' },
        { name: 'Test', text: 'Score on data kept aside' },
        { name: 'Blend', text: 'Weight by score, compare with the baseline' },
        { name: 'Explain', text: 'Charts and a plain summary' },
      ],
    },
    links: [
      { label: 'Open the live app', href: 'https://deepaksah07-forecastiq.hf.space' },
      { label: 'Code on GitHub', href: 'https://github.com/Deepaksah07/forecastiq' },
    ],
    gallery: [
      wide('forecastiq-dashboard.webp', 'Dashboard after uploading the airline data', 'ForecastIQ dashboard with a forecast summary and model scores'),
      wide('forecastiq-chart.webp', 'Every model on one chart', 'ForecastIQ chart comparing the forecasts of all models'),
      wide('forecastiq-models.webp', 'Scores on held-out data', 'ForecastIQ model comparison cards'),
      wide('forecastiq-stocks.webp', 'The same view for S&P 500 prices, where the baseline wins', 'ForecastIQ dashboard for S&P 500 data'),
      wide('forecastiq-landing.webp', 'Landing page', 'ForecastIQ landing page'),
      phone('forecastiq-phone.webp', 'On a phone', 'ForecastIQ on a phone screen', 1212),
    ],
  },
  {
    id: 'sp500',
    title: 'S&P 500 forecasting pipeline',
    areas: ['Machine learning', 'Data and BI'],
    kind: 'Personal project',
    year: '2026',
    summary: 'Five years of daily prices, from raw file to prediction API, and an honest look at how hard the market is to beat.',
    problem: 'The first version looked almost perfect. Its rolling averages already included the price it was asked to predict.',
    work: [
      'Uses real trading days only, instead of filling in weekends',
      'Predicts the daily change from past values, with ARIMA and LightGBM',
      'Tests one day ahead over the last 60 trading days',
      'Serves predictions through a FastAPI app',
    ],
    role: 'Solo project, from data cleaning to the API and the public results page.',
    results: [
      'Average miss over 60 days: ARIMA 1.08%, repeating yesterday’s price 1.10%, LightGBM 1.11%',
      'So no model clearly beats the simplest guess',
    ],
    tools: ['Python', 'pandas', 'statsmodels', 'LightGBM', 'FastAPI', 'GitHub Actions'],
    flow: {
      title: 'The pipeline',
      steps: [
        { name: 'Prices', text: 'Daily closes, 2015 to 2020' },
        { name: 'Clean', text: 'Trading days only' },
        { name: 'Features', text: 'Past changes and averages' },
        { name: 'Models', text: 'ARIMA and LightGBM' },
        { name: 'Test', text: '60 days, one day ahead' },
        { name: 'Serve', text: 'FastAPI and a public page' },
      ],
    },
    links: [
      { label: 'Open the results page', href: 'https://deepaksah07-sp500-forecasting.static.hf.space/index.html' },
      { label: 'Code on GitHub', href: 'https://github.com/Deepaksah07/sp500-forecasting-pipeline' },
    ],
    gallery: [wide('sp500-page.webp', 'The public results page', 'Results page of the S&P 500 pipeline with a price chart and a score table', 1300, 898)],
  },
  {
    id: 'taxing',
    title: 'Taxing what you can see',
    areas: ['Data and BI', 'Research'],
    kind: 'University project, team of three',
    year: '2026',
    summary: 'How four cities see, register and tax short-term rentals: Prague, Brussels, Barcelona and New York.',
    problem: 'Prague plans a national register for short-term rentals but has none in operation yet. Which checks already work in other cities?',
    work: [
      'Compared four listing snapshots per city with tourism and tax data',
      'Coded what hosts write in the licence field, and matched Barcelona’s numbers to its register',
      'Worked out the tax on one night for two guests in each city',
      'Analysed the data in Python and drew the charts in Tableau',
    ],
    role: 'I wrote the discussion section, which interprets the findings.',
    results: [
      '61.7% of Barcelona’s short stays match its register. In Prague and Brussels, no listing shows a number',
      'In 2025 Prague was back at 93.5% of its platform nights from 2019',
      '513 host accounts hold 61.9% of Prague’s short stays',
    ],
    tools: ['Python', 'Tableau', 'Inside Airbnb', 'Eurostat'],
    flow: {
      title: 'Where the numbers come from',
      steps: [
        { name: 'Listings', text: 'Inside Airbnb, four snapshots per city' },
        { name: 'Official data', text: 'Eurostat, city registers, tax rules' },
        { name: 'Python', text: 'Cleaning, coding and matching' },
        { name: 'Tableau', text: 'Charts and dashboard' },
        { name: 'Discussion', text: 'What it means for Prague' },
      ],
    },
    note: 'Unpublished coursework. The figures describe what the team observed and do not prove a cause.',
    gallery: [
      wide('tax-nights.webp', 'Platform nights compared with 2019, made in Tableau', 'Line chart of platform nights in four cities, indexed to 2019', 1372, 896),
      wide('tax-licence.webp', 'What hosts write in the licence field', 'Stacked bars of licence field contents in four cities', 1372, 896),
      wide('tax-hosts.webp', 'Share of listings held by larger host accounts', 'Bar chart of host concentration in four cities', 1372, 896),
    ],
  },
  {
    id: 'ardore',
    title: 'Ardore agency website',
    areas: ['Web development'],
    kind: 'Freelance work',
    year: '2026',
    summary: 'A motion-led website for a French marketing agency. Its headline assembles itself as you scroll.',
    problem: 'A creative agency has to show its style before anyone reads a word.',
    work: [
      'Scroll-driven headline and smooth scrolling with Framer Motion and Lenis',
      'Supabase for the data behind it, cached with TanStack Query',
      'Accessible interface parts with Tailwind CSS and shadcn/ui',
    ],
    role: 'Freelance front-end developer: design, build and deployment on Vercel.',
    results: ['Delivered as the agency’s production website'],
    tools: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'Framer Motion', 'Lenis', 'Supabase', 'TanStack Query', 'Vercel'],
    flow: {
      title: 'Architecture',
      steps: [
        { name: 'Interface', text: 'React, TypeScript, Tailwind CSS' },
        { name: 'Motion', text: 'Framer Motion and Lenis' },
        { name: 'Cache', text: 'TanStack Query' },
        { name: 'Data', text: 'Supabase' },
        { name: 'Hosting', text: 'Vercel' },
      ],
    },
    gallery: [
      wide('ardore-home.webp', 'Home page after the headline has assembled', 'Ardore home page', 1200, 750),
      wide('ardore-contact.webp', 'Contact page', 'Ardore contact page with a form', 1200, 750),
    ],
  },
  {
    id: 'korniza',
    title: 'Korniza Online',
    areas: ['Web development'],
    kind: 'Independent project',
    year: '2026',
    summary: 'An online shop for picture frames, wall art and gift sets in Kosovo and Albania.',
    problem: 'Frames come as singles, sets and larger sizes with different prices. Customers need to compare them without having to ask.',
    work: [
      'A custom WordPress plugin with a React shop front and PHP behind it',
      'Category filter for frames, sets and postcards',
      'Price guide with a size chart',
    ],
    role: 'Built independently, from design to launch.',
    results: ['Live and open to customers'],
    tools: ['WordPress', 'React', 'PHP', 'CSS'],
    flow: {
      title: 'Architecture',
      steps: [
        { name: 'WordPress', text: 'Runs the site' },
        { name: 'Custom plugin', text: 'PHP that loads the shop' },
        { name: 'Shop front', text: 'React app with filter and price guide' },
      ],
    },
    links: [{ label: 'Visit the shop', href: 'https://kornizaonline.com' }],
    gallery: [
      wide('korniza-walls.webp', 'Home page, frame sets', 'Korniza Online home page section with three framed prints', 1330, 496),
      wide('korniza-home.webp', 'Home page, opening', 'Korniza Online home page with two framed prints', 1100, 440),
      wide('korniza-shop.webp', 'Shop with the category filter', 'Korniza Online shop page', 1520, 470),
      wide('korniza-prices.webp', 'Price guide for sizes and sets', 'Price guide of the shop with frame sizes and sets', 970, 394),
      wide('korniza-gifts.webp', 'Gift boxes in the shop', 'Three gift boxes from the shop', 945, 260),
    ],
  },
  {
    id: 'uninudge',
    title: 'UniNudge',
    areas: ['Product', 'Research'],
    kind: 'University project, team of five',
    year: '2026',
    summary: 'A budgeting app concept for students who are paid once a term, not once a month.',
    problem: 'Grants and loans arrive in one lump sum, while most budgeting apps assume a monthly salary.',
    work: [
      'Interviewed 15 international students and grouped the answers into five insights',
      'Turned them into personas, user stories and acceptance criteria',
      'Set three objectives with nine key results',
      'Designed a prototype around one number: how much you can safely spend each week',
    ],
    role: 'One of five team members. The interviews, the prototype and the pitch were shared work.',
    results: ['Presented as a pitch with a working prototype. The product was not launched, so its key results are targets'],
    tools: ['User interviews', 'Personas', 'OKRs', 'Prototyping'],
    gallery: [
      phone('uninudge-setup.webp', 'Income setup', 'UniNudge prototype: income type, term income and safe weekly spend'),
      phone('uninudge-dashboard.webp', 'Budget dashboard', 'UniNudge prototype: remaining budget and spending categories'),
      phone('uninudge-alert.webp', 'On-track alert', 'UniNudge prototype: on-track message and category analysis'),
      phone('uninudge-score.webp', 'Health score', 'UniNudge prototype: budget health score of 82 out of 100'),
    ],
  },
  {
    id: 'techtonic',
    title: 'Techtonic AI architecture',
    areas: ['Enterprise and process'],
    kind: 'University project, team of three',
    year: '2026',
    summary: 'The enterprise architecture of an AI services company, from its goals down to its applications and data.',
    problem: 'A company that sells AI agents has to show how goals, processes, applications and data depend on each other.',
    work: [
      'One connected ArchiMate model with 270 elements and 232 relations',
      'Ten views for different readers, from the value chain to the data model',
    ],
    role: 'One of three team members on a shared model.',
    results: ['A complete, connected model. Five of its views are above'],
    tools: ['ArchiMate', 'Archi', 'Enterprise architecture'],
    note: 'Techtonic AI is a fictional company, invented for the course.',
  },
  {
    id: 'bpmn',
    title: 'Supply chain processes',
    areas: ['Enterprise and process'],
    kind: 'University coursework',
    year: '2026',
    summary: 'Three warehouse and export processes, drawn so that every hand-over between teams is visible.',
    problem: 'Goods get delayed when nobody can see who has to act next.',
    work: [
      'Moving stock between warehouses: five participants and 12 tasks',
      'Counting stock in cycles: four participants and 11 tasks',
      'Preparing export documents: four participants, nine tasks and five decision points',
    ],
    role: 'Modelled the processes in BPMN.',
    results: ['Three readable models that follow the BPMN 2.0 notation'],
    tools: ['BPMN 2.0', 'bpmn.io', 'Process modelling'],
  },
  {
    id: 'thesis',
    title: 'Briefing AI coding agents',
    areas: ['Research'],
    kind: 'Master’s thesis, in progress',
    year: '2026–2027',
    summary: 'Which kind of project context helps an AI coding agent most? An experiment with four of them.',
    problem: 'Teams guide AI coding agents with instruction files, but the evidence that these files help is mixed.',
    work: [
      'One agent builds the same booking system under four conditions, over 24 measured tasks',
      'Tasks run in random order within blocks, so learning effects even out',
      'Measures time, correctness, conventions, security, maintainability and cost',
      'A survey of 15 to 20 practitioners will check the resulting guidelines',
    ],
    role: 'Sole author.',
    results: ['No results yet. Submission is planned for April 2027'],
    tools: ['Claude Code', 'Design science', 'Experiment design', 'Survey'],
  },
  {
    id: 'shadow-it',
    title: 'Auditing shadow IT',
    areas: ['Research', 'Enterprise and process'],
    kind: 'University seminar paper',
    year: '2026',
    summary: 'Auditors check the systems they know about. This paper asks how to check the ones they don’t.',
    problem: 'Apps used without approval never appear in the inventory, so an ordinary IT audit misses them.',
    work: [
      'Mapped the risks of shadow IT to the five parts of the COSO control framework',
      'Suggested audit steps for each part',
      'Applied the result to the 2022 fines against Wall Street firms for unrecorded messaging',
    ],
    role: 'Seminar paper for the course Audit of Information Systems.',
    results: ['An audit plan that starts from habits and controls, not from a list of systems'],
    tools: ['COSO', 'Risk assessment', 'Audit planning'],
  },
  {
    id: 'agile',
    title: 'How agile teams adapt',
    areas: ['Research', 'Product'],
    kind: 'University seminar paper',
    year: '2026',
    summary: 'What slows agile teams down, and what experienced people do about it.',
    problem: 'Agile promises early and steady delivery. In practice, technical, organisational and human problems get in the way.',
    work: [
      'Reviewed an interview study with 19 agile experts by Meckenstock and Wallmichrath (2025)',
      'Grouped its measures into process, artefacts, technology and customer work',
      'Linked them to software process improvement and CMMI',
    ],
    role: 'Sole author. I also defended the paper in class.',
    results: ['Shows how small team-level fixes can grow into formal process improvement'],
    tools: ['Literature review', 'Scrum', 'CMMI'],
    note: 'The counts of impediments, consequences and measures come from the reviewed study.',
  },
]

export const findProject = (id: string) => projects.find((p) => p.id === id)
