## Reporting and recovery

- Built a separate Azure Data Factory pipeline to recover missing reports without rerunning the original database jobs.
- Compared execution IDs across Azure SQL databases to identify missing runs and checked recent row counts for partial writes.
- Accounted for gaps between run IDs and runs with no terminated sessions, avoiding a full scan of historical records on each check.
- Corrected a sorting error by changing the run ID column from text to `BIGINT`. Documented historical backfills, incremental loads and recovery procedures.

## Production monitoring

- Investigated differences in alert thresholds, environment mappings and routing rules during a monitoring migration.
- Reviewed ETL and orchestration logs to identify where support teams could distinguish failed jobs, skipped jobs and individual file errors.
- Traced missing Linux logs through agent status, service account permissions and Dynatrace ingestion settings.

## AI service reliability

- Developed monitoring queries for Azure OpenAI, Azure AI Search and Azure AI services covering availability, throttling, request failures and provisioned capacity.
- Reviewed synthetic HTTP checks that tested availability every five minutes, including periods with little user traffic.

## Operations and handoff

- Disabled schedules for retired workloads after checking dependencies and excluding shared resources.
- Standardized request categories and naming conventions, helped plan sprints and broke work into Jira tickets.
