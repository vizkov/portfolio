---
name: Saksham Chawla
email: chawla.saksham08@gmail.com
phone: +91 85278 89389
location: Bangalore, India · Open to relocation
links: https://www.linkedin.com/in/chawlasaksham, https://github.com/vizkov
---
# Summary
- [P00] Application Security · Business-Logic Exploitation · Threat Modelling · AI Security · LLM Automation · Architecture Review · Secure Design Review · Cloud Security
- [P01] 6.5+ years securing high-risk payments and large-scale financial systems.
- [P04] Leads the Architecture Review practice for Bangalore delivery.
- [P02] Performs goal-oriented security reviews of applications and AI platforms, focusing on business-logic exploitation.
- [P15] Sets engagement scope, traces findings back to design assumptions, trust boundaries, and turns them into decisions across design, configuration and code.

# Key achievements
- [P14] Practice leadership: Appointed to lead the Bangalore practice for Architecture Review, enabling a service offering as part of Bangalore delivery, offloading backlogged EMEA/NAM teams operating at capacity.
- [P06] Identity: Redesigned an AI platform's token model after finding a token-reuse flaw that exposed customer data and enabled unrestricted MCP/tool use, setting the scope for follow-on pentests that confirmed it exploitable.
- [P05] Impact: Found an attack chain (XSS, state-validation, confused-deputy and integrity-check flaws) in a vendor-cleared platform; persuaded sceptical AppSec VPs of its impact before a critical release, all fixed before go-live.
- [P16] Impact: Defined the redesign for a vendor-cleared payment platform's service trust (idempotent state validation, authorisation checks, registry ACLs, signed seed payloads), persuading sceptical VPs; applied before go-live.
- [P17] AI Validation: Created an LLM workflow to validate AWS Threat Designer's threat models claim by claim against client evidence, cutting the standard SLA of assessment delivery from 15 days to 10 days.
- [P12] Ownership: Took on responsibilities as point of contact for escalations and built runbooks that other delivery teams adopted, contributing to the team's Synopsys ACE Award for Customer Focus (2022).

# Experience

## UltraViolet Cyber — Bangalore — Jun 2021 to Present

- [B32] Via 2025 acquisition from Synopsys/Black Duck

## Staff Consultant — Feb 2026 to Present
- [B05] Author secure-design reference (authentication, authorisation, JWT, input validation and API security) as the baseline for design reviews. Sign off on engagement scope and review deliverables across Bangalore delivery.
- [B03] Built a workflow on retrieval over practice documentation, threat modelling, architecture risk analysis and cloud review skills, and MCP plugins that prime Threat Designer's inputs with client documents and guidance.
- [B02] Specified controls for LLM gateways, agents and MCP tools after mapping trust boundaries (STRIDE, MAESTRO): RBAC and hashed API keys, signed specs, tool schemas, agent-action logs
- [B20] Surfaced insecure design of user-scoped SSO tokens forwarded for service-to-service calls; redesigned with audience-scoped, sender-constrained, single-use, step-up tokens, DPoP binding, and revocation controls.
- [B24] Provide technical oversight to a team of 4, including reviewing and testing AI-enabled web applications: chatbots, AI-assisted maker-checker workflows and internal agent registries.


## Consultant — Feb 2024 to Jan 2026
- [B33] Set validation, redaction and detection controls for sensitive data (PII/JWTs) to resolve shared-responsibility ownership gaps between application and platform teams, flagged by AI-assisted pentest reports.
- [B34] Modelled insider-threat attack trees for internal systems, turning them into design controls and pentest scope; documented residual risk for risk owners, recommending whether to accept, defer or mitigate.
- [B35] Specified key rotation and management practices, secure S3 setup, mTLS with certificate pinning, per-client OIDC scopes, schema validation and gateway rate limits for payment microservices on AWS.
- [B07] Aligned design fixes across payments platforms with PCI DSS requirements; provided technical oversight to a team of 8 assessors who delivered 100+ VAPT engagements with no SLA misses in 12 months.
- [B21] Coached the assessors to own their work and communicate proactively with stakeholders, following client trackers, keeping runbooks and effort logs, enabling them to lead client calls independently.
- [B08] Revalidated compensating controls across sibling codebases and shared services by automating exploit revalidation (Python) over internal vulnerability and bug bounty databases, halving triage time per revalidation.
- [B29] Recovered an overdue assessment within a shortened deadline, demonstrating exploitation of missing authentication and a blind SSRF through automation (Python).

## Associate Consultant — Jun 2021 to Jan 2024
- [B11] Wrote runbooks with technical guidance to identify business-logic flaws, gather scope requirements and consume secure design review and threat modelling output during VAPT and secure code reviews.
- [B10] Led penetration testing, secure code review and secure design review across financial services; correlated systemic findings across multi-tenant and federated systems, guiding remediation to revalidation.
- [B14] Mentored junior assessors through hands-on shadowing on attack chains, business-logic exploitation and risk communication with stakeholders.

## Senior Associate — Lucideus Technologies (now Safe Security) — New Delhi — Jun 2018 to Jul 2019
- [B15] Ran an OWASP Top 10 workshop for 50 client developers to help them close out outstanding findings.
- [B16] Wrote a white paper that was later adopted, and shaped a thick-client security practice.

## Projects and writing
- [B17] [OSS](https://github.com/vizkov/oss): Secure code review methodology; submitted a code fix to an open-source VS Code extension.
- [B18] [Thick Client Security Assessment](https://medium.com/@chawla.saksham08), a blog series, and an [article on WebRTC security](https://medium.com/@chawla.saksham08).
- [B28] [job-radar](https://github.com/vizkov/job-radar): Open-source Claude Code job-search assistant: finds roles, scores fit, tailors CVs and letters.

## Volunteering — Mentors Without Borders — 2023
- [B19] Ran cybersecurity fundamentals sessions for young people from partner NGOs.

# Skills
- [K03] Security Architecture: Threat Modelling, Architecture Risk Analysis, Secure Design Review, Trust-Boundary Analysis, STRIDE, OWASP Risk Rating, Attack Trees
- [K04] AI Security: OWASP Top 10 for LLMs and Gen AI Apps, OWASP Top 10 for Agentic Applications, MAESTRO, AI Governance
- [K05] Cloud Security: AWS (IAM, S3, KMS, Secrets Manager, API Gateway, EKS, Bedrock), Shared-Responsibility Model, Zero Trust, AWS Configuration Review, Container Configuration Review
- [K09] Identity and API Security: OIDC Scopes, Mutual TLS (mTLS), Sender-Constrained Tokens (DPoP), JWT Security, Schema Validation, API Gateway Security
- [K01] Application Security: Secure SDLC (SSDLC), Secure Code Review, SAST/DAST, Software Composition Analysis (SCA), Web and API Penetration Testing
- [K02] Vulnerability Management: CVSS Risk Rating, Attack-Chain Analysis, Remediation Guidance, Bug Bounty Triage
- [K08] Standards and Protocols: OWASP Top 10, PCI DSS, Networking and Web Fundamentals (HTTP, DNS, TCP/IP)
- [K06] Tools: Burp Suite, Invicti, SQLMap, Nmap, Checkmarx, Sonatype, AWS Threat Designer
- [K07] Languages: Java, Python, JavaScript, TypeScript (Node.js), Bash, C/C++

# Education
- [E01] University of Texas at Arlington: Graduate coursework, focused on adversarial AI/ML (2019 – 2020)
- [E02] Jaypee Institute of Information Technology: B.Tech, Computer Science Engineering (2013 – 2017)
