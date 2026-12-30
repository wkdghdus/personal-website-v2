## Education

### Western University
London, ON
Bachelor of Science, Specialization in Computer Science
Sept. 2022 – Apr. 2028

**Relevant Coursework:** Data Structures and Algorithms, Operating Systems, Data Analytics and Databases, Intro to Machine Learning, Intro to Artificial Intelligence, Linear Algebra, Statistics, Enterprise-scale Software Development

## Experience

### Data Engineer Intern
TD Bank, Toronto, Canada
January 2026 – December 2026
- Maintained a production-grade **RAG ingestion platform** spanning **Azure SQL, Data Lake Storage, Azure Machine Learning, Azure Databricks**, and Azure OpenAI, processing and embedding **2,500–3,000 unstructured documents per ingestion cycle** across multiple lines of business
- Deployed an enterprise-developed **embedding model** across the RAG query engine and ingestion pipeline through CI/CD and VM-based releases, improving **retrieval accuracy from 95% to 98%** while reducing provisioned throughput from **285 to 150 PTUs**
- Optimized production **LLM inference infrastructure** by managing Azure OpenAI PTU/TPM allocation, model rollouts, and spillover routing, balancing **cost, latency, throughput**, and reliability under variable production workloads
- Built production **AI observability** across DEV/SIT, PAT, and PROD using Datadog, surfacing token consumption, model latency, rate limits, embedding-resource utilization, ETL failures, and infrastructure telemetry for **model and pipeline debugging**
- Architected and deployed a **closed-loop Synapse reliability system** that detects duplicate, blocking, long-running, and TempDB-intensive workloads and persists transient performance evidence before log rollover
- Applied **pool-specific remediation policies**, automatically terminating offending sessions and maintaining an auditable decision history
- Extended the platform into an **agentic database maintenance harness**, developing reusable AI skills for **adaptive threshold prediction, safety validation, runtime diagnosis, and policy-governed query termination** with deterministic execution guardrails and human-in-the-loop escalation
- Automated remediation of an estimated **3,500+ performance issues/month**, projected to save **1,200 support hours/month** and approximately **$432K CAD annually** while reducing workload delays, compute consumption, and unnecessary Synapse scaling
- **Named co-inventor on a patent application** for a closed-loop database remediation architecture combining performance detection, adaptive policy evaluation, autonomous query termination, user attribution, and auditable operational feedback
- Placed **2nd out of 19 teams** at the TD x Google Gemini Hackathon by building an **agentic multimodal AI copilot** that classified mortgage documents, extracted structured information, and performed **cross-document reasoning** to detect discrepancies
- Reduced mortgage review time from **1–2 weeks to under 2 minutes per file**; invited to pitch to TD CIO, SVPs, and product owners

### Applied AI Engineer Intern
Archisketch, Seoul, South Korea
September 2024 – January 2025
- Built and deployed **production-grade AI agents** — including persona-generation models, content-based furniture recommenders, floor-plan search tools, and CRM chatbots — powering multiple shipped product features and improving user task success
- Optimized agent architecture to cut furniture-recommendation latency from **60s → 10–18s** and reduce invocation cost from **$1+ → $0.05–$0.10** through context engineering, redesigning agent architecture, and adopting state-of-the-art researches
- Engineered RAG and recommendation system using **LangChain, LangGraph, Neo4J, Chroma, Pinecone, LlamaIndex, and Cohere reranking**, achieving **92% tool-invocation accuracy** and **86% user satisfaction** through **multi-layered human + LLM evaluations**
- Developed a scalable multimodal data pipeline transforming images, floor plans, and persona traits into retrieval-optimized datasets across **9 vector stores (5k–10k items each)** and **3 graph DBs (10k+ nodes, 100k+ edges)**; automated labeling for **100k+ 3D objects** to increase retrieval accuracy

## Projects

### [LLM from scratch](llm-from-scratch)
Python, PyTorch, Scikit-learn
March 2026 – April 2026
- Designed and implemented a **NLP model** with **decoder-only transformer** architecture from scratch incorporating **multi-head self-attention**, **causal masking**, and **absolute positional embeddings**
- Built a complete **text preprocessing pipeline** with **BPE tokenizer**, **sliding window data batching**, and **PyTorch DataLoader** for token-to-vector conversion

### [Video Virality Predictor](video-virality-predictor)
Python, AWS, PyTorch, NumPy, Pandas, Scikit-learn
October 2025 – March 2026
- Redesigned a **multimodal YouTube Shorts forecasting system**, improving weak early supervised performance through better alignment, stronger multimodal fusion/training pipelines, and new **7-day / 30-day forecasting horizons**
- Benchmarked **neural, linear, tree-based, and gated fusion models** using leakage-resistant pipelines, reproducible splits, and slice-based evaluation for **text-present vs. text-missing** scenarios **over 150k+ multimodal files**
- Implemented **OOF stacked ensembles** across four base models, improving RMSE(log) by the equivalent of **42,780 views at 7 days (+1.62%)** and **130,973 views at 30 days (+1.98%)**
- Built **embedding-space clustering and interpretation workflows** and delivered a **web app** for live 7-day / 30-day inference, showcased at **CUCAI** in a co-authored paper

## Technical Skills

**Languages:** Python, Java, C/C++, JavaScript, HTML/CSS, SQL, R
**Frameworks:** React, Django, JUnit
**Cloud / Tools:** AWS, Google Cloud, Azure, Git, GitHub, DataDog
**Databases:** MongoDB, Neo4j, Chroma, Pinecone
**Libraries:** Pandas, NumPy, Matplotlib, Scikit-Learn, PyTorch, TensorFlow, LangChain, LangGraph, LlamaIndex, Cohere
