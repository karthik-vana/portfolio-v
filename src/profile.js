// The site, offline answers and server prompt share this public record.
export const cv = '/KARTHIK VANA cv_ (2).pdf'
export const book = '/Karthik Vana-Portfolio.pdf'
export const github = 'https://github.com/karthik-vana'
export const email = 'karthikvana236@gmail.com'
export const phone = '+919398517097'
export const whatsapp = 'https://wa.me/' + phone.slice(1)
export const socials = {
  LinkedIn: 'https://www.linkedin.com/in/karthik-vana/',
  GitHub: github,
  Instagram: 'https://www.instagram.com/karthik_vana_/',
  X: 'https://x.com/karthikvana236',
  YouTube: 'https://www.youtube.com/@KarthikVana',
  Email: 'mailto:' + email,
}
export const intro =
  'Karthik Vana is an AI/ML engineer. He started with electrical engineering and now builds systems that understand images, answer questions and predict customer behaviour.'
export const education = [
  {
    degree: 'B.Tech in Electrical & Electronics Engineering',
    school: 'Raghu Engineering College',
    where: 'Visakhapatnam',
    dates: 'Mar 2021 – Apr 2025',
    logo: 'raghu_clg logo.webp',
    detail: 'Four-year full merit scholarship from the Government of Andhra Pradesh.',
  },
  {
    degree: 'M.Tech in Computer Science & Engineering',
    school: 'Avanthi Institute of Engineering & Technology (JNTU-GV)',
    where: 'Vizianagaram',
    dates: 'Sep 2025 – Jun 2027',
    logo: 'avanthi_clg logo.webp',
    detail: 'Artificial Intelligence & Machine Learning · In progress',
  },
]
export const experience = [
  {
    company: 'Goa Institute of Management',
    role: 'Big Data Analytics Research Fellow',
    dates: 'Apr – Jun 2026',
    where: 'Panaji, Goa',
    logo: 'GIM.jpg',
    detail:
      'During SRIP-2026, I worked with faculty on blockchain-based authentication for AI agents. I designed a protocol for agents to verify each other’s identities and wrote the research paper.',
  },
  {
    company: 'The Skill Union',
    role: 'AI/ML Engineer · Full-time',
    dates: 'Aug 2025 – Apr 2026',
    where: 'Hyderabad, Telangana',
    logo: 'SKILLUNION.webp',
    detail:
      'I built retrieval-augmented generation pipelines with LangChain and the GPT-4 API, tuned prompts, integrated and evaluated TensorFlow vision models and deployed vector databases.',
  },
  {
    company: 'Innomatics Research Labs',
    role: 'Data Science with GenAI Intern',
    dates: 'Nov 2025 – Mar 2026',
    where: 'Remote',
    logo: 'innomatics-logo.webp',
    detail:
      'I built, integrated and tested retrieval and agent workflows with LangChain, LangGraph, prompt engineering, MLOps and AWS.',
  },
  {
    company: 'Vihara Tech',
    role: 'Data Science Apprentice',
    where: 'Kukatpally, Hyderabad',
    logo: 'viharatech.webp',
    detail:
      'I prepared datasets and applied statistical modelling. FoodVision AI was my computer vision capstone.',
  },
  {
    company: 'YBI Foundation',
    role: 'ML Engineer Intern',
    dates: 'One month',
    where: 'Remote',
    logo: 'YBI FOUNDATION.webp',
    detail:
      'I implemented machine learning algorithms in Python with Scikit-learn and evaluated models with hyperparameter tuning.',
  },
]
export const papers = [
  {
    title: 'Power Quality Enhancement in Microgrid System Using PV-Based UPQC',
    status: 'Co-author · IJSREM · Apr 2025',
    note: 'ISSN 2582-3930 · DOI 10.55041/IJSREM44631',
    url: 'https://doi.org/10.55041/IJSREM44631',
  },
  {
    title:
      'BSAAP: Blockchain-Integrated Secure Agent-to-Agent Authentication Protocol for Multi-Agent AI Systems',
    status: 'Research manuscript · SRIP-2026',
    note: 'Goa Institute of Management · Paper and prototype',
    url: github + '/GIM-SRIP-2026',
  },
]
export const projects = [
  {
    name: 'ShopMind AI',
    image: 71,
    field: 'Conversational commerce',
    repo: 'E-Commerce',
    text: 'A shopper can compare products, ask about returns or find a gift within a budget. I built the assistant with nine model options, six personas and support for 14 languages.',
    stack: 'Python, Groq API, Llama 3.3 70B, Streamlit Cloud',
  },
  {
    name: 'FoodVision AI',
    image: 73,
    field: 'Computer vision',
    repo: 'FoodVision-AI',
    text: 'From a photo to a food label and a nutrient estimate. I tested three convolutional architectures across 34 food categories and deployed the app on Hugging Face Spaces.',
    stack: 'TensorFlow, ResNet50, VGG16, Flask, Redis, Docker, Gunicorn',
  },
  {
    name: 'Telecom Customer Retention System',
    image: 74,
    field: 'Churn prediction',
    repo: 'Telecom-Retention-System',
    text: 'Which customers are likely to leave? I used a seven-step pipeline on 7,043 records, balanced the training data and exposed churn predictions through a Flask API.',
    stack: 'Scikit-learn, SMOTE, Flask REST API',
  },
  {
    name: 'Credit Card Risk Prediction System',
    image: 75,
    field: 'Default risk',
    repo: 'CREDIT-CARD_PREDICTION-',
    text: 'I compared five models on over 150,000 financial records to estimate default risk. A Flask endpoint serves individual risk scores.',
    stack: 'XGBoost, Random Forest, SMOTE, Flask, Render',
  },
  {
    name: 'UIDAI Data Hackathon 2026',
    field: 'Public services',
    repo: 'UIDAI-Data-Hackathon-2026',
    text: 'Samaveshi Aadhaar uses enrolment patterns to forecast demand, flag unusual activity and identify regions with gaps in access.',
    stack: 'Python, machine learning, forecasting',
  },
  {
    name: 'COVID-19 Forecasting',
    field: 'Time series',
    repo: 'COVID-19_Forecasting',
    text: 'I used historical case data to explore how trends in the spread of COVID-19 could inform forecasts.',
    stack: 'Python, time series analysis, Matplotlib',
  },
  {
    name: 'Pizza Store Analysis',
    field: 'Delivery operations',
    repo: 'PIZZA-STORE-Delivery-Time-Analysis',
    text: 'I analysed order and delivery times to find bottlenecks in a pizza store’s delivery process.',
    stack: 'Python, Pandas, Seaborn',
  },
  {
    name: 'Car Price Prediction',
    field: 'Regression',
    repo: 'Car-Price-Prediction',
    text: 'I built a tool that estimates the resale value of a car from its characteristics and makes predictions available through a web app.',
    stack: 'Python, Flask, Scikit-learn',
  },
]
export const skills = {
  Languages: 'Python, SQL, HTML/CSS',
  'AI/ML':
    'Machine learning, Deep learning, Generative AI, LLMs, NLP, Computer vision, RAG pipelines, Agentic AI, Prompt engineering, Fine-tuning, Transfer learning, Random Forest, Gradient boosting, SMOTE, Hyperparameter tuning, Decision trees, Logistic regression, CNN, RNN, LSTM, ResNet50, VGG16, Image classification, NER, Sentiment analysis, BERT, YOLO, Segmentation, Object detection',
  Frameworks:
    'PyTorch, TensorFlow, Scikit-learn, LangChain, Hugging Face Transformers, FastAPI, Flask, React, Streamlit, Keras, LangGraph, OpenCV, FastAI, OpenAI APIs, XGBoost, LightGBM, CatBoost, Django, NLTK, spaCy, PIL, Albumentations, Node.js, Express, Next.js, Tailwind CSS',
  Tools:
    'Pandas, NumPy, MLflow, Docker, Git, Gunicorn, Optuna, SHAP, Grad-CAM, Jupyter, VS Code, Anaconda, Gemini for Workspace, CI/CD, Kubernetes',
  Cloud:
    'AWS, GCP, MongoDB, PostgreSQL, MySQL, Redis, Vector databases, Oracle Cloud, SageMaker, Cloud AI',
  Viz: 'Power BI, Tableau, Matplotlib, Seaborn, Excel',
  Research:
    'Problem solving, Analytical thinking, Team collaboration, Technical communication, Research and documentation',
}
export const highlights = [
  [
    'UIDAI Data Hackathon 2026',
    'National shortlist for an ML system that flags anomalies in identity records.',
  ],
  [
    'Tata Group · Forage',
    'In a GenAI simulation, I explored fintech data, profiled risk and built dashboards to guide collections.',
  ],
  [
    'Deloitte · Forage',
    'I used forensic data analysis to spot anomalies and summarised audit findings for executives in a simulation.',
  ],
  ['Internshala · 2025', 'As a student ambassador, I led campus outreach and guided 25+ students.'],
  [
    'Peer mentoring',
    'I mentor juniors in Python, machine learning fundamentals and career planning.',
  ],
  ['Languages', 'Telugu (native), English (fluent) and Hindi (intermediate).'],
]
export const credentials = [
  {
    name: 'OCI Generative AI Professional · 2025–27',
    iso: 'Oracle',
    link: 'https://catalog-education.oracle.com/pls/certview/sharebadge?id=3BFA403ED940B10C0041C7B6790E9F4E452C755C304560FFAA9DF62FA050AA26',
  },
  {
    name: 'OCI Data Science Professional · 2025',
    iso: 'Oracle',
    link: 'https://catalog-education.oracle.com/pls/certview/sharebadge?id=0E9752C0D544E1FE26C720651AF1AC7593BC0478AE88669F69B011D8B5CBC704',
  },
  {
    name: 'Gemini Certified University Student · 2025–28',
    iso: 'Google',
    link: 'https://edu.google.accredible.com/b6933df4-5f33-476b-8cfb-b19db4997c4b',
  },
  {
    name: 'Google Advanced Data Analytics Capstone',
    iso: 'Coursera',
    link: 'https://www.coursera.org/account/accomplishments/records/Z9F0WG7HRN9W',
  },
  {
    name: 'Google Analytics Certification',
    iso: 'Google Skillshop',
    link: 'https://skillshop.credential.net/18d5f46b-71c9-4ac9-bce1-ddab07ee096c',
  },
  {
    name: 'Introduction to Data Science',
    iso: 'Cisco',
    link: 'https://www.credly.com/badges/60c388ac-5350-414d-91c7-5e93b396cf13/linked_in_profile',
  },
  {
    name: 'Discover data analysis',
    iso: 'Microsoft',
    link: 'https://learn.microsoft.com/api/achievements/share/en-in/KarthikVana-3306/H7CP7VC8?sharingId=1CFADFFE79E74F46',
  },
  {
    name: 'Python for Data Science & AI',
    iso: 'IBM',
    link: 'https://drive.google.com/file/d/1uzqBsbrYWjpyuDZYMcQDNUchPusXZ8Z9/view?usp=drivesdk',
    restricted: true,
  },
  {
    name: 'TCS iON Career Edge – Young Professional',
    iso: 'TCS',
    link: 'https://drive.google.com/file/d/1HgoqNpdgLrrqJFx4xhJiJcvy0PoHMHJ4/view?usp=drive_link',
    restricted: true,
  },
  {
    name: 'Data Analytics Job Simulation',
    iso: 'Deloitte / Forage',
    link: 'https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/9PBTqmSxAf6zZTseP/io9DzWKe3PTsiS6GG_9PBTqmSxAf6zZTseP_ute9fHtY6Py7Ji83p_1756995143186_completion_certificate.pdf',
  },
  {
    name: 'Data Science & Analytics',
    iso: 'HP LIFE',
    link: 'https://drive.google.com/file/d/1rAZssbPVGrU9sIqbhfb4mduHGp7uUK3G/view?usp=drivesdk',
    restricted: true,
  },
  {
    name: 'Machine Learning · Mar 2026',
    iso: 'AWS',
  },
  {
    name: 'Springboard 7.0 · Deep learning, NLP, computer vision and applied AI',
    iso: 'Infosys',
  },
  {
    name: 'GenAI Powered Data Analytics Job Simulation',
    iso: 'Tata Group / Forage',
  },
]
