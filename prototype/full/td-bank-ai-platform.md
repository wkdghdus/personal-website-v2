## Embedding model migration

- Deployed an internally developed embedding model across the document ingestion pipeline and the RAG query engine, replacing Azure OpenAI embedding endpoints.
- Rolled out releases through GitHub Actions and Azure virtual machines. Validated chunk-level embeddings and end-to-end loads into Azure SQL.
- Improved retrieval accuracy from **95% to 98%** and reduced provisioned throughput by **47%**, from 285 to 150 PTUs, through the migration and related infrastructure changes.

## Production document ingestion

- Maintained Azure pipelines processing **2,500–3,000 documents per cycle**, including PDFs, HTML pages and SharePoint content.
- Configured ingestion rules for multiple lines of business across Azure Data Lake Storage, Databricks, Azure Machine Learning and Azure SQL.
- Managed Azure OpenAI capacity, model upgrades and spillover routing to balance latency and cost as demand changed.

## Monitoring and infrastructure design

- Built Datadog dashboards for ingestion failures, inference latency, rate limits, model memory usage and database performance across development, test and production environments.
- Designed Azure infrastructure for a new AI initiative and documented service connections, dependencies and deployment requirements.

## TD × Google Gemini Hackathon

- Placed **second out of 19 teams** with a prototype that classified mortgage documents, extracted income details and flagged discrepancies across files.
- Earned an invitation to present the prototype to TD’s CIO, senior vice presidents and product owners.
