// Public facts only. Shared by the page, printable résumé and Nova.
const github = 'https://github.com/karthik-vana'
export const person = {
  name: 'Karthik Vana',
  role: 'AI/ML Engineer',
  email: 'karthikvana236@gmail.com',
  github,
  linkedin: 'https://www.linkedin.com/in/karthik-vana/',
  intro:
    'I started in electrical engineering, studying how to improve power quality in a microgrid. Today I build machine learning systems that interpret images, find patterns in customer data and answer questions in natural language.',
  languages: 'Telugu (native), English (fluent), Hindi (intermediate)',
}

export const projects = [
  {
    id: 'shopmind',
    title: 'ShopMind AI',
    category: 'Conversational AI',
    summary:
      'A shopping assistant that helps people compare products, work within a budget and understand return policies.',
    detail:
      'I built the conversation around a shopper’s constraints. A shopper can switch between six personas and select from 14 languages. The Streamlit interface keeps the chat history and shows response time as the conversation unfolds.',
    stack: ['Python', 'Groq', 'Streamlit', 'Llama 3.3'],
    repo: github + '/E-Commerce',
    demo: 'https://e-commerce1.streamlit.app/',
    evidence: 'See the prompt design',
    file: 'blob/main/src/prompts/ecommerce_prompts.py',
    caption: 'Conversation paths',
  },
  {
    id: 'foodvision',
    title: 'FoodVision AI',
    category: 'Computer vision',
    summary:
      'A food classifier that turns a meal photo into a dish prediction and a nutrition lookup across 34 categories.',
    detail:
      'I compared a custom convolutional network with VGG16 and ResNet50. A Flask app serves the models and looks up nutrient estimates for the predicted dish. A photo alone can’t determine the actual portion size.',
    stack: ['TensorFlow', 'Flask', 'Redis', 'Docker'],
    repo: github + '/FoodVision-AI',
    demo: 'https://huggingface.co/spaces/karthik-vana1/FoodVision-AI',
    evidence: 'Inspect the model registry',
    file: 'blob/main/config.py',
    caption: 'Object recognition',
  },
  {
    id: 'telecom',
    title: 'Telecom Customer Retention',
    category: 'Churn prediction',
    summary:
      'A model that identifies subscribers at risk of leaving, helping a retention team decide whom to contact first.',
    detail:
      'I explored how contract type, tenure and monthly charges relate to churn. The Flask endpoint scales the inputs and uses a tuned random forest to estimate risk. The saved training comparison shows how the classifiers trade precision for recall.',
    stack: ['Python', 'scikit-learn', 'Random Forest', 'Flask'],
    repo: github + '/Telecom-Retention-System',
    evidence: 'View training comparison',
    file: 'blob/main/models/model_comparison.png',
    caption: 'Subscriber clusters',
  },
  {
    id: 'credit',
    title: 'Credit Card Risk Prediction',
    category: 'Risk modelling',
    summary:
      'A classification study using more than 150,000 credit records to explore default risk.',
    detail:
      'I compared classifiers on financial and repayment features, then connected a random forest to a Flask form. The project explores how class imbalance affects the detection of rare defaults. It is a research prototype.',
    stack: ['Python', 'Random Forest', 'scikit-learn', 'Flask'],
    repo: github + '/CREDIT-CARD_PREDICTION-',
    evidence: 'Read the training code',
    file: 'blob/main/all_models.py',
    caption: 'Decision surface',
  },
]

export const archive = [
  ['Samaveshi Aadhaar · UIDAI Data Hackathon 2026', 'UIDAI-Data-Hackathon-2026'],
  ['Car price prediction', 'Car-Price-Prediction'],
  ['Pizza delivery time analysis', 'PIZZA-STORE-Delivery-Time-Analysis'],
  ['COVID-19 forecasting', 'COVID-19_Forecasting'],
  ['Movie recommendation', 'Movie_Recommendation'],
  ['E-commerce sales analysis', 'E-commerce-Sales-Analysis-using-MySQL'],
].map(([title, slug]) => ({ title, url: github + '/' + slug }))

export const experience = [
  {
    org: 'Goa Institute of Management',
    role: 'Big Data Analytics Research Fellow · SRIP-2026',
    date: 'Apr – Jun 2026',
    place: 'Panaji, Goa',
    text: 'I worked with faculty on how autonomous agents can verify one another’s identities. I designed a blockchain-based authentication protocol and wrote the research manuscript.',
  },
  {
    org: 'The Skill Union',
    role: 'AI/ML Engineer · Full-time',
    date: 'Aug 2025 – Apr 2026',
    place: 'Hyderabad',
    text: 'I built retrieval-augmented generation (RAG) components with LangChain and GPT-4, configured vector databases and integrated TensorFlow vision models. I also evaluated the models and refined prompts.',
  },
  {
    org: 'Innomatics Research Labs',
    role: 'Data Science with GenAI Intern',
    date: 'Nov 2025 – Mar 2026',
    place: 'Remote',
    text: 'I developed and tested data science projects with AWS and MLOps tools. I used LangChain and LangGraph to connect retrieval pipelines with AI agents.',
  },
]

export const earlier = [
  {
    org: 'Vihara Tech',
    role: 'Data Science Apprentice',
    text: 'Data preparation, feature engineering and statistical modelling.',
  },
  {
    org: 'YBI Foundation',
    role: 'ML Engineer Intern',
    text: 'Model evaluation and hyperparameter tuning with scikit-learn.',
  },
]
export const education = [
  {
    title: 'M.Tech in CSE · Artificial Intelligence & Machine Learning',
    school: 'Avanthi Institute of Engineering & Technology, JNTU-GV',
    date: 'Sep 2025 – Jun 2027 (expected)',
  },
  {
    title: 'B.Tech in Electrical & Electronics Engineering',
    school: 'Raghu Engineering College',
    date: 'Mar 2021 – Apr 2025',
  },
]
export const skills = {
  'Programming & data': 'Python, SQL, Pandas, NumPy, Matplotlib, Seaborn, Power BI',
  'Machine learning':
    'scikit-learn, XGBoost, Random Forest, Gradient Boosting, SMOTE, hyperparameter tuning',
  'Deep learning & vision':
    'TensorFlow, Keras, CNNs, LSTM, ResNet50, VGG16, transfer learning, OpenCV, image classification',
  'Generative AI & NLP':
    'LangChain, LangGraph, AI agents, RAG, prompt engineering, Hugging Face Transformers, OpenAI APIs, NER, sentiment analysis, vector databases',
  'Data & deployment':
    'MySQL, PostgreSQL, MongoDB, Redis, Flask, Docker, Gunicorn, Streamlit, AWS, GCP, Git',
  Collaboration:
    'Problem solving, analytical thinking, teamwork, technical communication, research and documentation',
}
export const research = [
  {
    title:
      'Blockchain-Integrated Secure Agent-to-Agent Authentication Protocol for Multi-Agent AI Systems',
    status: 'Research manuscript · Submitted',
    date: '2026',
    venue: 'Journal of Systems Architecture',
    url: github + '/GIM-SRIP-2026',
    text: 'At Goa Institute of Management, I studied how independent AI agents can establish trust before they exchange information. The repository includes the BSAAP manuscript and prototype.',
  },
  {
    title: 'Power Quality Enhancement in Micro grid System Using PV Based UPQC',
    status: 'Co-authored publication',
    date: 'Apr 2025',
    venue: 'IJSREM · DOI 10.55041/IJSREM44631',
    url: 'https://doi.org/10.55041/IJSREM44631',
    text: 'Our work studied how a photovoltaic-powered unified power quality conditioner can reduce voltage and current disturbances in a microgrid.',
  },
]
export const achievements = [
  'Government of Andhra Pradesh full merit scholarship for four years of undergraduate study.',
  'Shortlisted in the UIDAI Data Hackathon 2026 for work on anomaly detection in Aadhaar enrolment data.',
  'Tata Group GenAI simulation on Forage covering financial risk profiling and collections strategy.',
  'Deloitte Data Analytics simulation on Forage covering forensic analysis and anomaly detection.',
]
export const community = [
  'As an Internshala Student Ambassador in 2025, I guided more than 25 students and led campus outreach.',
  'I mentor junior students in Python, machine learning fundamentals and career development.',
]
export { certifications } from './certifications.js'
