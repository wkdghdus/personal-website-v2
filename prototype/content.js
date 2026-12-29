// Placeholder content, taken from the current site. Oldest first; add an entry and the page grows.
export const entries = [
  {
    "slug": "archisketch",
    "kind": "Work",
    "title": "Archisketch, Growth R&D",
    "by": "Applied AI Engineer Intern",
    "start": "2024-09",
    "when": "Sep 2024 to Jan 2025",
    "line": "AI agents, recommendations and retrieval for an interior design company.",
    "body": [
      "Archisketch is an interior design and spatial technology company building AI-powered tools for furniture discovery, floor plan search, and customer engagement. As an Applied AI Engineer Intern on the Growth R&D Team, I developed end-to-end AI systems that transformed sparse, unstructured product and spatial data into scalable retrieval, recommendation, and chatbot experiences."
    ],
    "link": ""
  },
  {
    "slug": "a-post",
    "kind": "Writing",
    "title": "A blog post goes here",
    "by": "Writing",
    "start": "2025-06",
    "when": "Jun 2025",
    "line": "Posts sit on the same line as everything else, on the day they were written.",
    "body": [
      "The post itself goes here."
    ],
    "link": ""
  },
  {
    "slug": "predicting-purchasing-intention",
    "kind": "Projects",
    "title": "Predicting Online Shoppers’ Purchasing Intention",
    "by": "Western University",
    "start": "2025-10",
    "when": "Oct 2025 to Nov 2025",
    "line": "Which of 12,330 shopping sessions end in a purchase, and why.",
    "body": [
      "The core goal was not only to build an accurate classifier, but also to understand which behavioral signals explain purchase intent. In an e-commerce setting, this type of model can help teams identify high-intent shoppers, improve customer targeting, prioritize remarketing resources, and design more effective conversion strategies.",
      "The project followed an end-to-end data science workflow: exploratory data analysis, feature engineering, preprocessing, feature selection, model training, hyperparameter tuning, evaluation, and interpretation. The final modeling comparison showed that ensemble tree-based methods, especially Random Forest, provided the strongest overall performance across key classification metrics while preserving useful interpretability through feature importance analysis."
    ],
    "link": "https://github.com/wkdghdus/Predicting-Purchasing-Intention"
  },
  {
    "slug": "video-virality-predictor",
    "kind": "Projects",
    "title": "Video Virality Predictor",
    "by": "Western AI",
    "start": "2025-10",
    "when": "Oct 2025 to Mar 2026",
    "line": "Forecasts views for short videos from their picture, sound and words.",
    "body": [
      "Video Virality Predictor is an end-to-end multimodal machine learning system for forecasting the future performance of YouTube Shorts. The project was designed around a practical question: can early video, audio, text, and metadata signals be used to estimate how many views a short-form video will receive after fixed post-publish horizons?",
      "The final system predicts YouTube Shorts view counts at 7-day and 30-day horizons using a reproducible pipeline that collects videos, extracts raw media artifacts, generates dense embeddings for each modality, fuses those embeddings into model-ready feature sets, trains multiple supervised regressors, evaluates model behavior across missing-modality slices, and exposes the result through a live web application for inference on uploaded MP4 files and metadata.",
      "My work focused on redesigning the project from a weak early supervised-learning setup into a more rigorous multimodal forecasting system. The key change was introducing fixed forecasting horizons and stronger data-alignment contracts. Instead of training on inconsistent mixed-age targets, the redesigned pipeline labels each video at explicit post-publish ages, joins all modalities through a canonical video_id, and trains models against clear 7-day and 30-day targets."
    ],
    "link": "https://github.com/Western-Artificial-Intelligence/video-virality-predictor"
  },
  {
    "slug": "td-bank-ai-platform",
    "kind": "Work",
    "title": "TD Bank, AI Platform",
    "by": "Data Engineer Intern",
    "start": "2026-01",
    "when": "Jan 2026 to Apr 2026",
    "line": "Document pipelines, retrieval and monitoring for the bank’s AI platform.",
    "body": [
      "TD Bank is a major Canadian financial institution delivering banking, lending, and enterprise technology services across multiple lines of business. As a Data Engineer Intern on the AI Platform team, I worked on production-grade AI data infrastructure supporting document ingestion, embedding generation, RAG retrieval, model endpoint migration, Azure resource management, monitoring, and greenfield AI system design."
    ],
    "link": ""
  },
  {
    "slug": "llm-from-scratch",
    "kind": "Projects",
    "title": "Building a GPT-Style LLM from Scratch",
    "by": "Personal Project",
    "start": "2026-03",
    "when": "Mar 2026 to Apr 2026",
    "line": "Tokenizer, embeddings and attention, written by hand in PyTorch.",
    "body": [
      "Building a GPT-Style LLM from Scratch is a personal deep learning project focused on implementing the core components of a modern decoder-only language model from first principles. The project follows the learning path of Build a Large Language Model (From Scratch) by Sebastian Raschka while translating each concept into working PyTorch code, dev-log explanations, and progressively more realistic model-building modules.",
      "The goal was not simply to use an existing LLM API or fine-tune a pretrained model. Instead, the project was designed to answer a deeper engineering question: what actually happens inside an LLM before text becomes predictions?",
      "The result is a structured educational codebase and technical writing series that demonstrates how raw text is transformed into tensors, how neural networks learn from loss signals, and how attention mechanisms allow language models to build contextual representations."
    ],
    "link": "https://github.com/wkdghdus/LLM"
  },
  {
    "slug": "deep-concept-model",
    "kind": "Projects",
    "title": "Deep Concept Model (DCM)",
    "by": "Independent Research Proposal",
    "start": "2026-03",
    "when": "Mar 2026 to now",
    "line": "A research proposal for machines that reason over concepts, not words.",
    "body": [
      "Deep Concept Model (DCM) is a research proposal for building a formal system that reasons directly over concepts rather than over natural language tokens. The central idea is that concepts can be represented as compositional mathematical structures, generated from primitive elements, verified through formal proof tools, and registered into an expanding ontology.",
      "The proposal argues that language may be a bottleneck for machine reasoning. Current large language models operate primarily through token prediction, which means their reasoning is mediated by linguistic sequences. DCM explores a different route: define concepts formally, compose them through algebraic and type-theoretic operations, verify whether the resulting structures are meaningful, and use the verified results to grow a computable ontology.",
      "The first target domain is formal mathematics, especially elementary number theory, because mathematical concepts are naturally compositional and can be verified using proof assistants. Lean 4 and Mathlib provide the formal infrastructure: definitions, theorems, proof dependencies, type checking, and a large existing library of verified mathematical knowledge."
    ],
    "link": ""
  },
  {
    "slug": "collectlite",
    "kind": "Projects",
    "title": "CollectLite",
    "by": "Personal Project",
    "start": "2026-04",
    "when": "Apr 2026",
    "line": "A place for people to label data, disagree, and settle on an answer.",
    "body": [
      "CollectLite is a full-stack human-data collection and model-evaluation platform for turning raw RAG examples into labeled, reviewable, exportable datasets. It is designed as a lower-scale reconstruction of the system class used by human-data and model-evaluation teams: project owners upload examples, generate labeling tasks, optionally ask a model for suggestions, route work to annotators, compute consensus, resolve disagreement, monitor quality, and export training/evaluation-ready data.",
      "The implementation is intentionally scoped around one strong MVP workflow: RAG relevance labeling. A dataset row contains a user query and a candidate retrieved document. Annotators label the document as relevant, partially_relevant, or not_relevant. The system can generate model suggestions with Cohere Rerank when an API key is configured, or fall back to a local lexical-overlap scorer for demo/dev environments.",
      "This document is tailored toward system design: what each component does, why it exists, how data moves through the system, which invariants protect correctness, and where the current implementation is complete versus intentionally left as future work."
    ],
    "link": "https://github.com/wkdghdus/collect-lite"
  },
  {
    "slug": "td-bank-data-engineer",
    "kind": "Work",
    "title": "TD Bank, TD Data",
    "by": "Data Engineer Intern",
    "start": "2026-05",
    "when": "May 2026 to Aug 2026",
    "line": "Azure automation, platform operations and process improvement.",
    "body": [
      "During my extended term at TD Bank, I worked across data engineering, platform automation, infrastructure operations, and internal process improvement. My primary contributions included building a production ADF automation solution, decommissioning unused Analytical Zone infrastructure, and improving the DevSecOps request intake workflow."
    ],
    "link": ""
  },
  {
    "slug": "nous",
    "kind": "Projects",
    "title": "Nous",
    "by": "Personal Project",
    "start": "2026-06",
    "when": "Jun 2026 to now",
    "line": "A private knowledge system that remembers where every idea came from.",
    "body": [
      "Nous is a local-first personal self-knowledge system designed to turn raw life data into a structured, source-backed model of a person over time.",
      "The project began from a question: what would it take to build a personal data resource rich enough that future AI systems could understand not just isolated notes, but a person's memories, values, beliefs, decisions, projects, relationships, contradictions, questions, and changes over time?",
      "Instead of starting with a chatbot, vector database, or visualization layer, I designed Nous around a more fundamental requirement: build the underlying personal knowledge base first, and make that data portable, auditable, provenance-backed, reviewable, and safe for future agents to consume."
    ],
    "link": "https://github.com/wkdghdus/nous"
  },
  {
    "slug": "waypoint",
    "kind": "Projects",
    "title": "Waypoint",
    "by": "Personal Project",
    "start": "2026-08",
    "when": "Aug 2026 to now",
    "line": "Turns a learning goal into a plan that adapts as you go.",
    "body": [
      "Waypoint is an adaptive self-learning curriculum builder designed to turn an open-ended learning goal into a concrete, resource-backed plan that a learner can actually execute and revise over time.",
      "The core product idea is simple: a learner describes what they want to become capable of doing, how much time they have, what they already know, and how they prefer to learn. Waypoint converts that input into a structured objective, helps the learner select appropriate external resources, builds a dependency-aware curriculum, schedules the unfinished work within real time constraints, tracks progress, and proposes safe adjustments when the original plan no longer matches reality.",
      "The system is deliberately not designed as an AI tutor that invents complete lessons. Instead, it acts as a planning and adaptation layer around high-quality external learning resources. The product separates learning intent, curriculum structure, resources, milestones, scheduled tasks, activity, evidence of capability, and plan revisions so that checking off a task is never confused with actually reaching the learner's objective."
    ],
    "link": "https://github.com/wkdghdus/waypoint"
  },
  {
    "slug": "td-bank-ai-platform-return",
    "kind": "Work",
    "title": "TD Bank, AI Platform",
    "by": "Data Engineer Intern",
    "start": "2026-09",
    "when": "Sep 2026 to Dec 2026",
    "line": "Back on the AI Platform team.",
    "body": [
      "I returned to the AI Platform team from September to December 2026."
    ],
    "link": ""
  }
];
