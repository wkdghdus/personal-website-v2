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
- Maintained a production-grade **Azure data and AI ingestion platform** spanning Azure SQL, Azure Data Lake Storage, Azure Machine Learning, Databricks, and Azure OpenAI, processing and embedding **2,500–3,000 unstructured documents per ingestion cycle** across multiple lines of business
- Configured and validated end-to-end ingestion workflows across **DEV/SIT, PAT, and PROD**, managing pipeline configurations, data loads, embedding validation, and downstream Azure SQL persistence for reliable environment-specific releases
- Deployed and migrated an enterprise **embedding model** through GitHub Actions CI/CD and VM-based release workflows, improving **retrieval accuracy from 95% to 98%** while reducing provisioned throughput from **285 to 150 PTUs**
- Architected and deployed the **PSS Kill Query platform** using Azure Data Factory and T-SQL, orchestrating multi-stage Synapse health checks, configurable **pool-level policies**, decision stored procedures, automated session remediation, centralized state management, and audit-history persistence
- Engineered an **observability and evidence pipeline** that captures transient Synapse performance data before log rollover, correlates workload events with user and application metadata, and surfaces remediation history through centralized monitoring for incident investigation and auditability
- Built an **AI-driven database operations harness** with reusable skills for adaptive threshold recommendation, policy validation, runtime assessment, and guarded remediation, codifying expert DBA decision patterns into **repeatable machine-executable workflows**
- Automated remediation of an estimated **3,500+ Synapse performance issues/month**, projected to save **1,200 support hours/month** and approximately **$432K CAD annually** while reducing workload delays, compute consumption, and unnecessary infrastructure scale-ups
- **Named co-inventor on a patent application** for a closed-loop database remediation architecture combining performance detection, adaptive policy evaluation, autonomous query termination, user attribution, and auditable operational feedback
- Decommissioned **15 Analytical Zones** by tracing cloud-resource dependencies and resolving infrastructure teardown bottlenecks, delivering approximately **$394K in tracked infrastructure cost savings or avoidance**
- Placed **2nd out of 19 teams** at the TD x Google Gemini Hackathon, engineering a multimodal document-ingestion and cross-referencing pipeline that reduced mortgage review time from **1–2 weeks to under 2 minutes per file** for a **$105B renewal portfolio**

### Applied AI Engineer Intern
Archisketch, Seoul, South Korea
September 2024 – January 2025
- Designed and optimized **scalable ETL pipelines** processing **100K+ assets** across **SQL, NoSQL, and graph databases**, transforming sparse, unstructured inputs into structured, retrieval-optimized datasets across **9+ data stores** (10K+ nodes, 100K+ relationships)
- Automated **data validation** and **quality monitoring** workflows for 100K+ assets with anomaly detection, ensuring data accuracy, consistency, and integrity across **ingestion pipelines**
- Optimized **database query performance** and caching strategies, reducing retrieval latency by **70%** (from 60s to under 18s)
- Developed and deployed **Python**-based APIs (FastAPI) to integrate with **data pipelines**, enabling low-latency data access and enrichment for cross-functional product teams
- Partnered with product managers, senior engineers, and cross-functional stakeholders to translate business requirements into **scalable data solutions**, authoring technical documentation and system design diagrams to support knowledge-sharing and onboarding

## Projects

### [CollectLite](collectlite)
Next.js, TypeScript, FastAPI, PostgreSQL, Docker, Cohere
April 2026
- Architected and shipped a **full-stack data labeling platform** (**Next.js/TypeScript**, **FastAPI**, **PostgreSQL 16**, **Docker Compose**) with **20+ typed REST endpoints** and 8 workflow screens spanning dataset ingestion, annotator workbench, review queue, metrics, and JSONL/CSV export
- Mapped workflow violations to precise HTTP semantics (**404** missing, **409** locked/duplicate, **410** deleted export, **422** invalid input) so clients recover deterministically rather than string-matching error messages
- Designed a **14-table PostgreSQL schema** with **Alembic migrations** and **SQL check constraints** enforcing a **7-state task lifecycle** (created → suggested → assigned → submitted → needs_review → resolved → exported)
- Kept ingestion and task generation **idempotent** across re-uploads with deterministic **SHA-256 source hashing** and project-scoped uniqueness

### [Nous](nous)
Ruby, Markdown, YAML, JSON, Knowledge Graphs
June 2026 – September 2026
- Architected a **local-first knowledge system** with a reusable Ruby domain core, designing stable-ID data models and provenance-aware workflows for ingesting, reviewing, linking, and exporting structured records without requiring a hosted database
- Engineered **transactional filesystem operations** with file locking, atomic replacement, scoped rollback, collision handling, path containment, and concurrency controls to maintain data integrity across multi-file mutations
- Built a security-focused agent interface with **bounded read APIs**, stable record identities, symlink and path-traversal protection, and human-reviewed state transitions, preventing automated clients from receiving unrestricted filesystem or canonical-data access
- Developed **fixture-driven regression and adversarial tests** covering ingestion, graph generation, rollback, concurrency, malformed records, duplicate IDs, source integrity, filesystem attacks, and deterministic repeated operations

## Technical Skills

**Languages:** Java, Python, C/C++, JavaScript, HTML/CSS, SQL, R
**Data & Databases:** Neo4j, MongoDB, Chroma, Pinecone, Azure SQL, Azure Data Lake Storage, Snowflake
**Frameworks & Libraries:** React, JUnit, Django, FastAPI, Pandas, NumPy, Matplotlib, Scikit-learn, PyTorch, TensorFlow, LangChain, LangGraph, LlamaIndex, Cohere
**Cloud & DevOps:** Azure (Azure ML, Azure OpenAI), AWS (S3), GitHub Actions, CI/CD, Docker, Git
**Tools & Platforms:** Datadog, VS Code, Figma, Java Swing
