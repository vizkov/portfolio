## [S01] The payment settlement finding

**Themes:** Impact, high standards, challenging assumptions, communicating risk to executives.

**Situation:**

- A Fortune 100 global financial and banking institution had redesigned its payment settlement platform, decoupling the UI, the authentication and authorisation service, and the downstream payment services.
- One component had not been security tested in its decoupled form. Another vendor had tested the platform a year earlier, in its coupled form, and had not tested the decoupled one.
- The Payments SVP and AppSec leadership were watching, and the review had to finish before go-live, which was fast approaching. That made the review urgent as well as hard.
- A scheduling error meant my planned leave would fall before the deadline.

**Task:** The options on the table were to hand it to someone with less payments experience, time-box the testing, or cut the scope. I thought all three would leave the client exposed on a critical system.

**Action:**

- I argued for keeping the full scope and offered to work weekend shifts before my leave to make it fit.
- I spent the first days on developer documentation, design reviews, earlier threat models and several codebases, including components just outside scope.
- That's where I found four chained high-severity flaws: an XSS through a legacy UI service that was still active and had never been decommissioned; insecure state validation in the subscriber-push configuration; loosely coupled service-to-service calls with a confused-deputy pattern; and a missing integrity check that let payment details meant to be immutable be edited.
- I tested and exploited the chain to confirm it.
- I then recommended design changes, which the team incorporated before go-live:
  - secure workflow state validation: idempotent operations, service-to-service authorisation checks, payload validation at every transition boundary, and explicit transition maps that store authoritative states keyed by workflow/entity ID;
  - strict ACLs and namespace isolation for the bootstrapping service registry;
  - signing and validating seed payloads;
  - an integrity check for the payment data that was meant to be immutable;
  - for the plaintext relay (the same service passed payment data through the UI service in plaintext): service-side channels, hashed entities for reference, and encryption if the UI relay was a hard requirement. No PCI DSS requirement was cited for this one: do not claim one.
- The client pushed back, with hesitancy as well as urgency: the components had previously been cleared, and go-live was close. The Payments and AppSec VPs doubted the finding because a vendor had cleared the platform.
- I then walked the AppSec VPs, the Payments SVP, product owners and developers through the chain, with live exploit demonstrations, and showed which of the earlier review's assumptions didn't hold.

**Result:**

- The demonstrations turned the pushback into acceptance: the bank accepted all four findings and they were fixed before go-live, and the team incorporated all the design changes I recommended. My input changed the go-live outcome on this engagement only; no other case.
- At the mid-2025 renewal, the client manager's case turned on how many high-severity, business-logic and chained findings we had delivered.
- Chained business-logic cases are hard to find on applications that several vendors have tested year after year, and this one came out of a single assessment.
- It was a major part of that case, along with the team's other work.
- The findings from the assessments of these payment systems were fixed before go-live.

**Lesson:** Doing right by the client sometimes means challenging decisions already made, including another vendor's conclusions. Evidence and a clear walkthrough are what make that land.

**Keep it honest:**

- The renewal was an account and team result that your finding and your team's work contributed to.
- Don't claim them as yours alone.
- You know this from the client manager, your reporting manager and the director.

**If they probe:**

- "Why did the other vendor miss it?" As far as I could tell, they tested components in isolation and relied on design assumptions about trusted service calls, and they had tested the coupled version a year earlier, not the decoupled one. The flaw only appears when you chain across services.
- "Was it business logic if an XSS was involved?" Yes. The XSS was the entry point, and the other three flaws turned it into business-logic impact. It was a second-order, downstream attack chain: the XSS combined with insecure state validation in the "subscriber-push" model configuration, and with loosely coupled service-to-service interaction. Together they became business-logic flaws in the payment workflows, with real financial impact, including insider-threat scenarios. I found and confirmed the chain across the design review, code review and penetration test.
- "Wasn't pushing back on scope risky?" Yes. I offered a concrete trade-off (weekend shifts) rather than just saying no.
- "Did your finding cause the renewal?" Not on its own. The client manager prepared the renewal case, and the client manager, my reporting manager and the director told me this finding and the team's work were a major part of it. The bank works with many vendors, and we were one of them.
- "How do you know?" The client manager, my reporting manager and the director told me.

### Renewals and the account

- Five renewals, one each year: 2022, 2023, 2024, 2025 and 2026. The 2022 renewal is the trial-to-annual-contract conversion (S03). The 2026 renewal brought in a new team of 4.
- I was part of the consecutive renewals through mid-2025. Each was the culmination of what the team and I delivered that year; the individual stories from my Associate Consultant and Consultant years are the evidence, and the highest bonus allocation three years running comes from the same record.
- At the mid-2025 renewal, while the renewal data was gathered and assessed, the director and managers highlighted my work; the renewal outcome is the proof.

### Related facts

- **Payments testing:** my penetration tests covered AWS cloud infrastructure (multi-tenant and federated systems), with SAST/DAST coverage using Checkmarx and Sonatype, Nmap as part of network coverage, Java code reviews and design reviews. I tested web services and microservices, including the payments applications, which were built as microservices. Secure design review was also part of my work as an assessor on the bank account. I did whitebox testing as part of those assessments.
- **Software composition analysis:** done (backs the SCA item in K01). Which tools beyond the Sonatype coverage, and on which engagements, are not recorded.
- **Cloud:** AWS configuration review was part of my threat modelling and secure design review work as an assessor, on the AWS infrastructure of the payments systems I assessed. Threat modelling work includes AWS cloud infrastructure. The threat models and design reviews of those systems covered the shared-responsibility split.
- **PCI DSS:** on the bank account (assessor from 2022, now technical oversight) I tested payment systems in PCI DSS scope with vulnerability assessment and penetration testing, secure code review and secure design review, including insider-threat, goal-oriented and business-logic scenarios. I tested the systems; I did not decide what was in PCI scope. No PCI assessor or audit claim; do not use "extensive" or "very familiar".
- **What I tested in the payment systems (all explainable in detail):** how secrets and keys were stored (key vaults); APIs exposed to third-party consumers, including federated systems; file-based batches between merchants and the platform (incoming transactions and settlements, and outgoing); fraud and abuse scenarios; and onboarding and migration in multi-tenant systems, including moving customers from one system to another.
- **Not claimed:** HSMs or tokenisation, 3-D Secure or SCA (I tested MFA, not the card-payment confirmation step), KYC identity checks, and regulation by name (PSD2, DORA, EBA: unsure whether the reports named any).
- **Insider threat:** a testing scenario on the bank account. I never worked on an "insider-threat system"; I modelled insider-threat scenarios: attack trees in threat models I delivered for internal-only systems used by internal employees, turned into design controls and pentest scope.
- **Client placeholder:** "the bank" stands for the client; my penetration testing, secure code review and secure design review work (CV B10) covered financial services.
- **Threat models and design reviews:** from 2024 I built threat models and secure design reviews for payments and financial systems (no count recorded, never claim one). I also worked from the client's data-flow and architecture diagrams and drew my own.
- **Design recommendations in assessments:** key rotation and key-management practices and secure S3 configuration for a payments service, under the AWS shared-responsibility model; and, for assessments with service-to-service calls (especially internal, non-internet-facing): mTLS authentication with TLS security and certificate pinning/validation, per-client scopes with OIDC tokens in federated setups, schema validation for workflow-based business logic, and usage-based rate limits at gateways. I recommended these; the team or client implemented them. Which engagement and when are not recorded beyond the Consultant years. I also aligned design fixes for payment platforms with PCI DSS requirements (CV B07); no PCI requirement was cited for the plaintext relay above.
- **Cloud and identity depth (interview limits):** I can explain IAM, S3, KMS, Secrets Manager, API Gateway, EKS, Bedrock and CloudWatch Logs. IAM is explainable but not something I designed: little IAM or ACL design experience. Containers: configuration review only. No Terraform or CloudFormation review. CI/CD: I only consumed SAST/SCA output. I have reviewed SSO/federation setups (no concrete example recorded).
- **Not held:** design authority, architecture review board or CAB experience. No certifications held, in study or booked (CISSP, CCSP, SABSA, TOGAF, AWS Security Specialty). OSWE is covered in S08.
- **Years:** I have 6+ years of hands-on penetration testing (my figure). Testing roles span about 6.5 calendar years (Lucideus Jun 2018 to Jul 2019, then Jun 2021 onward); technical oversight began mid-2025, so the share spent testing personally is not measured.

## [S02] Recovering an escalated assessment

**Themes:** Pressure, bias for action, resourcefulness.

**Situation:** In my Consultant role, on the bank account, an assessor went on leave after submitting incomplete work on the SLA date. Other vendors had already reported high-severity issues in the same authentication module, and our logs were missing test cases. The client escalated and expedited the deadline.

**Task:** Deliver conclusive, confirmed findings and a revised report within the expedited deadline.

**Action:**

- Black-box testing wouldn't fit the time, so I borrowed from white-box methods.
- I used scan logs, Jira tickets, documentation and automated scan reports to work out which workflows mattered and narrow the attack surface.
- I confirmed missing authentication and a blind SSRF, automated both proofs of concept in Python, and wrote business-impact scenarios.
- I updated the client and internal contacts at every step.

**Result:** We delivered within the expedited deadline. The client's escalation turned into praise for the speed and quality, and the company director recognised the work.

**Lesson:** Speed and quality aren't opposites if you're methodical about where you spend the time.

## [S03] Becoming the account's escalation point

**Themes:** Ownership beyond role, simplifying process, enabling a team.

**Situation:**

- The bank was comparing several consultancies, and we were on a trial agreement. Our team lead was stretched, and the client's practices were very different from other accounts.
- The systems on the account were not single applications. They were multi-tenant, federated platforms made of many services, with sibling codebases and several platform and orchestration services around them, so the challenge was tracking systemic findings across all of it.
- Cross-functional dependencies widened the scope of revalidation efforts, design reviews, code reviews and pentest validations, because of upstream and downstream impacts, consumer and producer push-subscribe models and maker-checker controls. Those led to a family of anti-patterns. In this period I met perimeter-only security, security by obscurity, distributed sensitive data exposure and second-order attacks; confused deputy and pass-the-token belong to the same family but surfaced later (S01, S07).

**Task:** I was an assessor, but I took on supporting the team lead alongside my own assessments. Detecting those attacks and mitigating them at that scale needed an execution approach, and that is what I built.

**Action:**

- I became the first point of contact for escalations, working with assessors and project managers.
- That showed me the root problem: people understood the SOW, SLAs and client expectations differently.
- I listed the pain points, then built a training, lookup and feedback resource (technical runbooks and guidebooks) on the client's specific practices, so people could answer their own questions. The runbooks give technical guidance on identifying business-logic flaws, gathering scope requirements, and using secure design review and threat modelling output during VAPT and secure code reviews (CV B11). I developed it over the years as an Associate Consultant; the revalidation work it covered was manual, before the Python scripts (S08).
- To deliver successfully I had to chase and maintain cross-team relationships, understand their requirements, derive meaning and scope from complex and at times undocumented knowledge bases, and give the teams appropriate, tailor-fit recommendations (guidance, not controls I built) that kept time to remediate and turnaround low.

**Result:**

- Assessors and project managers became more self-sufficient, which freed the team lead's time.
- It was adopted in my own team first, in 2022, and then by other teams (NAM/EMEA) on the account around the time I was promoted to Consultant (2024), as the standard way of working on that account; it was adopted as part of standard guidance.
- Adoption pooled everyone's security output as guidance and references, so findings were tracked in one place, and with it came centralisation: everyone's work became pooled, shared and tracked. The methodology scaled to the complexity of large systems, so mitigations, risk identification, stakeholder expectations and effective communication could happen at scale. This is my own account of the effect; there is no measured figure behind it.
- It was part of the wider team effort that moved the client from a trial to an annual contract, and the team received the Synopsys ACE Award for Customer Focus (2022).

**Lesson:** Problem-solving isn't tied to job title. The most useful thing I did that year wasn't a finding.

**Keep it honest:** Say the trial-to-annual-contract outcome was a team result that your work contributed to. Don't claim it as yours. The award was the team's.

### Related facts

- **Recognition:** I received RSUs separately, from the director, at the 2023 contract renewal (the next one after the 2022 award); they recognise this methodology and its adoption in my own team. I received the highest bonus allocation in my team and across the other teams for the bank, three years running (2022 to 2025 account record).
- **CV choices:** the CV does not mention the RSUs (they stay here and may go in a cover letter) or the bonus allocation. P12 stays as worded (technical runbooks other delivery teams adopted, contributing to the 2022 award): decided by me on 2026-12-01, so reviewers need not flag it again.
- **Which flaw classes belong to which time:** during 2021 to 2024 (Associate Consultant) I met perimeter-only security, security by obscurity, distributed sensitive data exposure and second-order attacks. Confused deputy surfaced in the later payment settlement finding (S01) and pass-the-token in the S07 finding; they are the same family of anti-patterns, not ones I met in this period.
- The requirements breakdown, risk mapping and stakeholder communication that go with this method are recorded under S07 (my current Staff Consultant work).

## [S04] Mentoring a stuck colleague

**Themes:** Developing others, teaching by doing.

**Situation:** A junior colleague, skilled but demoralised, had hit a wall trying to get remote code execution in a hardened environment. I mentored several junior assessors this way during 2021 to 2024, as an Associate Consultant, through hands-on shadowing on attack-chain thinking and client communication; this story is one of them.

**Task:** Help him get unstuck in a way that built his own problem-solving, not just solve it for him.

**Action:**

- I asked management to let him shadow me.
- When we got stuck, I talked through my thinking, the resources I was using and what mattered to the client.
- I showed him how, because of how the framework behaved, the same vector he was using for RCE could give us SSRF instead.
- Then I set him a follow-up task, building a small subnet scanner, so he could see the real impact for the client.

**Result:** He said it rebuilt his confidence. Later, on an important client, he found business-logic issues on his own and credited that exercise. He is the colleague the CV line (B14) refers to.

**Lesson:** My responsibility isn't only to clients but to the people I work with. Showing how works better than telling.

## [S05] Standing by a severity rating

**Themes:** Disagreement, integrity, handling ambiguity.

**Situation:** I reported a high-severity issue in a critical admin application that had never been tested. The client's AppSec team asked us to lower it. They didn't dispute the risk; a high would create extra work for them.

**Task:** Management was torn between client satisfaction and accuracy. I knew from experience with this client that a lower rating would mean it wouldn't be fixed soon.

**Action:** I raised it with my technical lead, who took it to management. Instead of arguing in email, I ran a functional walkthrough of the impact and brought in the client's developer contact. He agreed the impact was real. When I was asked for my view, I recommended keeping the rating.

**Result:** The final decision was a compromise in favour of the client relationship. It wasn't the outcome I argued for, but the developer walkthrough meant the client understood the real risk.

**My role in the decision:** I advised and documented the risk, contributed to the discussion and saw the outcome; I did not decide. In design reviews the same applies to residual risk: I document it for the risk owners and recommend whether to accept, defer or mitigate.

**Lesson:** Doing right by the client and keeping them happy can conflict. I make my case with evidence, then commit to the decision once it's made.

**Say this clearly:** "Disagree and commit" is what they're testing. Show you argued your case with evidence, accepted the decision, and didn't escalate further.

## [S06] Taking on too much

**Themes:** Mistake / failure, self-awareness.

**Situation:** Early on, a project manager asked if I could run two assessments at once because work had piled up. I said yes without checking how the workload would be managed, carrying over an assumption from other accounts.

**Task:** Deliver both on time, on an account where every assessment had its own client customisations.

**Action:** I struggled to prioritise. Partway through, I realised I could meet both client deadlines but would miss the internal review deadline. I told my technical lead early rather than at the last minute, and he moved the internal review window.

**Result:** Both assessments met the client SLA. I missed the internal review deadline; because I flagged it early, my technical lead moved the review window and it stayed an internal scheduling issue, not a client one.

**Lesson:** Taking initiative is good, but I now clarify roles and constraints before committing to parallel work, and I flag risks as soon as I see them. Our team later won the Customer Focus award on the bank account.

## [S07] Threat modelling an enterprise AI platform

**Themes:** New technology, ambiguity, recent impact.

**Situation:**

- A Fortune 100 global financial and banking institution was rolling out an enterprise GenAI stack on AWS: a LiteLLM gateway, an agent configuration platform and an MCP-enabled customer support chatbot.
- These systems handled sensitive customer data and had many upstream and downstream dependencies, so a weakness in one agent or tool could reach well beyond it.
- The platform was heading for launch, so the review had to finish before it went live.
- Delivery for this engagement was being backfilled from the Bangalore team to support NAM/EMEA teams that were at capacity.

**Task:** Lead the threat modelling for these systems (three threat models, all mine), with no established playbook for agentic AI in our practice.

**Action:**

- I mapped trust boundaries across the gateway, agents and tools, then worked through the OWASP Top 10 for LLM Applications with STRIDE and MAESTRO.
- I specified controls for the LLM gateways, agents and MCP tools (I recommended them; the platform teams own implementation; which ones were not already in the platform's design is not recorded):
  - spoofing: RBAC for the admin UI; a hashed virtual API key stored in RDS;
  - tampering: Pydantic validation; hook misconfiguration checks; signed specs;
  - model poisoning: version pinning; canary testing; model output validation;
  - extraction: detection and labelling of PII to reduce LLM memorisation risk; PII and customer data kept out of LLM prompts;
  - steering: strict tool input/output schemas; validating API calls and command execution;
  - toxicity: human approvals; source attribution;
  - regulation: documented opt-outs;
  - logging: audit trails and agent-action logs.
- The biggest risks were excessive agency, over-permissioned agents and MCP tools, supply chain, retrieval and embedding weaknesses, and unbounded consumption.
- I also assessed their guardrails and governance.
- The most serious finding was in the agent configuration platform, where app developers onboard and configure agents. I found it as part of the threat model, in a design walkthrough of the onboarding flow; I did not test it live.
- The onboarding flow reused the same authorisation token for the GPT service layer, so a token meant only for configuring agents also gave access to the LLM gateway itself, outside the controls intended for it. The chain was SSO, then the token, then the LLM gateway, then the agent service layer, then the GPT service layer.
- As a result, the support ticketing system and support chatbot used by support and operations teams could be leveraged to extract customer information, and to reach other agentic and system tooling exposed through excessive agency and overly broad permissions.

**Result:**

- The findings set the scope of the follow-on penetration testing in the contract extension.
- After the readout call the client's development teams tested the flaw internally and confirmed the whole finding exploitable (the token reuse as well as the excessive agency and over-permissioned agents), and cited that as their reason for the follow-on penetration test. The follow-on penetration tests, scoped from my findings, then confirmed it exploitable (CV P06).
- I recommended the redesigned token model (the CV says "redesigned"; the client implements it):
  - service-to-service: sender-constrained (bound) tokens; short access-token lifetimes with audience and scope checks; single-use, nonce-backed tokens for sensitive actions;
  - user session: step-up and nonce checks for high-risk actions; the JWT bound to the client with DPoP; gateway session version and revocation.
- The fix is the client's: it is their system, so remediation and the decision to ask for revalidation are theirs. They have not come back for revalidation yet, so the fix is not yet verified.
- The platform served every app developer and internal team in the enterprise building agentic features, and because the token reuse was a design flaw, every agent and MCP tool built on it was susceptible, creating an enterprise-wide attack surface.
- I delivered three threat models spanning multiple customer-data systems across the bank's AWS estate: (1) an AI data-aggregator platform interacting with multiple data sources, transforming the data and serving consumers; (2) a platform serving customer data to different services for different purposes; (3) a GenAI layer with an agent-configuration platform and an application consuming the customer platform's services, including a chatbot serving support teams' search queries.
- The first of those three was the first threat model delivered from Bangalore, using our new methodology with the existing AI-assisted tooling; I began building the LLM workflow during that first assessment, from the tool's shortcomings.
- It made the threat modelling methodology and my initiative a success, which led to further convergence of Bangalore delivery for such engagements and to my official appointment.

**Lesson:** Classic threat modelling still works for AI systems, but the question shifts from "who can reach this?" to "what can this agent do on someone's behalf?"

**Rehearse first:** Rehearse this one most. It's your strongest recent story and the one most relevant to AI security roles. Be ready for: who told you the client confirmed it internally, and who owned the fix.

### Related facts

- **How I work in the Staff Consultant role:** I break complex security requirements and scope down and enumerate caveats and hidden edge cases, which lets me present comprehensive detail that covers all stakeholders (application owners, developers, product managers and leadership). The same applies to identifying risk, mapping attack vectors by severity, likelihood and impact, and stakeholder communication: mapping upstream and downstream impact shows each stakeholder what a finding means for their part. Each assessment was peer reviewed by AppRisk leadership, which is the leadership audience.
- **AI-enabled application assessments (current bank team of 4, technical oversight):** the assessments include reviewing and testing web applications against the OWASP Top 10 for LLM Applications: applications with chatbots, AI assisted maker-checker workflows (they process financial and compliance documents as part of the workflow), and internal web stores that host skills, agents and MCP servers (the CV calls these internal agent registries). This is oversight of the team's work; which parts I tested personally and which attack classes were run live are not recorded, so ask before the CV or a letter says more than "provide technical oversight to a team of 4 for the bank that includes reviewing and testing".

## [S08] Automating exploit revalidation

**Themes:** Efficiency, initiative, scaling a team.

**Situation:** As part of the virtual security team my firm provided to the bank's InfoSec leadership (as an assessor, March 2022 to July 2025), where I also triaged the bug bounty submissions, I saw that vulnerability management data, bug bounty reports and past penetration test findings sat in separate places. Revalidation was manual (check the risk portals, validate old findings, validate bug bounty reports, and validate the same issues on sibling code bases), so revalidating old and sibling findings was slow and repetitive.

**Task:** Cut the time spent on triage and revalidation without lowering the quality of the conclusions.

**Action:**

- I built the script myself, in Python, between February 2024 and July 2025, as a Consultant.
- It pulled details from the vulnerability management dashboards into one attack surface and risk posture view, added bug bounty data and old pentest, threat model, design review and code review reports, then auto-ran known exploits for a single assessment's findings and against successive iterations, sibling codebases and shared services.
- The risk portals were also the vulnerability management portals and held every detail, so the script fetched the vulnerable requests and payloads directly and updated their structure where needed.
- That let me revalidate compensating controls quickly.

**Result:**

- Triage time fell by around 50%: the work took one day before and half a day with the script.
- Developers got answers faster, and work closed faster.
- Assessors spent the saved time on deeper business-logic testing, where the most serious findings come from. The SLAs stayed the same; more coverage could be given within them.
- The script and the process I built were widely adopted by other assessors.

**Lesson:** Automate the repeatable checks so people can spend their time on the judgement calls.

### Related facts

- **Motivation:** it came from OSWE (OffSec Web Expert) preparation and practice. I prepared for and attempted the exam; the certification is not held and is not claimed.
- **B11 (Associate Consultant, June 2021 to January 2024, the bank's vulnerability management programme):** triaging bug bounty submissions; correlating SAST/DAST, software composition analysis (SCA) and code review findings in the bank's central risk platform; writing source-code-level remediation guidance; tracking fixes through revalidation. (The CV's B10 now carries the correlation and revalidation; the CV's B11 is the runbooks, see S03.)
- **NIST Cybersecurity Framework:** I know it. It was removed from the CV skills rows on 2026-11-25; where it was applied is not recorded.

## [S09] Building self-sufficient assessors

**Themes:** Leadership, developing others, scaling a team.

**Situation:**

- As an assessor on the bank account for years, I had to be self-sufficient, and I built processes, guidebooks and runbooks that other teams adopted as the standard for working on that account.
- In mid-2025 I became technical overseer (TO) on the bank account (August 2025, my first time as TO on that account) for a team of eight who had been newly onboarded and were coming in from another delivery account, through the 2025 acquisition as the business unit shrank.
- Their previous exposure had not built self-sufficiency: they lacked orientation towards the process standardisation, runbooks and guidance that I had built and honed earlier, which had lifted the quality of the previous team I was part of.
- The ownership change from Synopsys/Black Duck to UltraViolet Cyber brought a multitude of changes, including team shuffling and a resource crunch.
- I was informed that the incoming assessors posed challenges: there were many escalations on the account they were previously assigned to, and report revisions had been an issue there too. This was highlighted as a challenge when I came in.

**Task:** Bridge that gap: get the assessors working proactively while keeping quality and SLAs steady.

**Action:**

- I reviewed every deliverable for technical accuracy and severity (peer review is part of technical oversight, and every deliverable is quality assured) and unblocked assessors mid-engagement.
- Then I showed them how to be proactive rather than reactive: ownership leads to accountability, which shows up in how their performance is judged.
- I showed how visibility comes from initiatives: keep your own runbooks, understand the trackers and pipelines your technical overseers, project managers and reporting managers keep for the client, and use pentesting skills such as enumeration and pivoting on the work around the job: understanding processes, client expectations, escalations and root causes.
- I had them record observations in a central knowledge base.
- I taught stakeholder communication as a skill, not a chore: transparency with the client and internal stakeholders, how their work is reviewed internally and by the client, what gets measured and what gets deferred.
- Writing VAPT reports became practice for writing escalation replies, and logging effort against what was delivered under the SLA made their work quantified and recognisable.

**Result:**

- By the end, assessors were leading client stakeholder calls without supervision.
- The team delivered 100+ assessments with no missed SLAs over 12 months (the oversight ran mid-2025 to mid-2026), per the project managers' contract tracker that the client manager presented at renewal.
- There were no client escalations during the 12 months.
- Report revisions fell (they did not drop to zero). The client manager highlighted this in renewal presentations, and the contract renewed successfully; during the renewal negotiations the director and managers highlighted that the change played a significant role in contract renewals.

**Lesson:** Self-sufficiency doesn't come from process alone; people have to be shown how visibility, accountability and communication work.

**If they probe:**

- "Are those your numbers or the team's?" The team delivered, and the numbers are the contract's, from the project managers' tracker. I reviewed, unblocked and taught.
- "Why did you have to teach this?" Their process hadn't exposed them to it, and I had learned it on the bank account.
- "How do you lead the AI threat modelling work and oversee a team at once?" By then the bank team ran smoothly, streamlined and polished over the months through the processes and coaching I had put in, which freed my bandwidth. I proposed the threat modelling practice because the Bangalore team didn't offer that service yet and my bandwidth was free; I delivered the first assessments with my own methodology, and was appointed to lead it once they succeeded.

### Related facts

- As technical overseer, performance reviews are part of my job: my feedback shapes how the assessors' managers process their performance reviews.
- The bank team of 4 is my current team, where I am TO.
- I built the threat modelling methodology for the practice (backs P14).

## [S10] Building an AI-assisted threat modelling workflow

**Themes:** New technology, initiative, scaling a practice.

**Situation:**

- The NAM/EMEA teams were at capacity in delivering threat modelling, secure design review and architecture risk analysis. My TO work was streamlined and had freed my bandwidth, I saw gaps in what Bangalore offered, and I proposed a Bangalore offering for all clients instead of backfilling and support for specific clients.
- My manager set out what had to happen before it could be official (director sign-off, the client manager, a sales offering, moving customers there), and I explained the case. I delivered the initial assessments using the methodology I created with the tooling that already existed; only after they succeeded was I appointed to lead the practice.
- Assessors, new and experienced, already used the practice's internal documentation as their reference for client expectations, technical guidance and training.
- AWS Threat Designer is supposed to build a system model and generate threats from the scoping documents, persona interview transcripts and reference documents. It created redundant data flows, assets and components, invented scope and included out-of-scope components, conflicted with the evidence and claims, and was inaccurate on likelihood, impact and severity and on business goals and risks. I noticed by validating its output against the documentation, code files, design reviews, pentest reports and architecture diagrams.

**Task:** Standardise the methodology on STRIDE and OWASP Risk Rating, and get new assessors productive quickly with AWS Threat Designer and the workflow, without trusting its output blindly.

**Action:**

- While other practice leads worked on improving the AWS tool's configuration, I built an LLM-based workflow on that documentation, using retrieval, skills for threat modelling, architecture risk analysis and cloud configuration review, and plugin and MCP support to fetch other information when needed.
- It works in three phases.
- Before the assessment, retrieval over the practice's internal Confluence pages primes and curates the client's documents and code, customer expectations and our threat modelling methodologies, workflows, security patterns and anti-patterns, mitigation guidance and risk scoring into the structured input Threat Designer consumes, so its output follows how the practice delivers; the runbooks let new assessors learn threat modelling by using it.
- Before and during the assessment, assessors use it to look up or learn threat modelling, technically or not.
- After Threat Designer has run, the validation methodology I created checks its output: separate, isolated LLM contexts, in a different LLM from the tool's, validate each claim, observation and fact against both the client's documents and code and the practice's documents. I wrote prompts for each case: scope, attack surfaces, threat agents, system components, remediation and existing security controls.
- The AWS tool's models are Claude. The client approved the tooling, including this workflow and the use of client data in it, and signs off on the tooling before we use it; it was configured and set up specifically in their environment using the LLM access they provided.

**Result:**

- The first threat model delivered from Bangalore used the methodology with the existing tooling; the workflow came from the shortcomings I saw there. I started building it during that first assessment, it became a workflow of its own when I started my next one, and it was improved over later assessments.
- With the workflow, the time to deliver against the standard SLA fell from 15 days to 10 days (backs P14). I know it from a pilot I ran, a different pilot from the embellished AI integration one left out in the header (its size and dates are not recorded; never claim a count). The CV says it as "cutting the standard SLA of assessment delivery from 15 days to 10 days" (P17).
- Output accuracy improved: system components and models became more accurate and rooted in the threat modelling scope, not in the system's design or architecture, so the data fit the security context.
- Other assessors on other accounts have started using the workflow, and I am rolling the methodology out to more assessors.

**Lesson:** An AI tool is only as trustworthy as the evidence you validate it against, so the validation step is the methodology.

**If they probe:**

- "Which AI generates the threat models?" AWS Threat Designer. I don't replace it: my workflow primes its inputs and validates its output.
- "Where do the models run, and what about client data?" The AWS tool's models are Claude, and the client signs off on the tooling before we use it. My part is the methodology around it; the checking runs in a different LLM from the tool's, and the client approved the tooling, including this workflow and the client data in it.
- "How do you catch hallucinations?" Validating the tool's output against the same evidence is the core of the methodology; I don't treat its output as fact.
- "What was the impact?" The first threat model delivered from Bangalore used the methodology with the existing tooling; the workflow grew out of it, and assessors have started using it. Delivery time against the standard SLA fell from 15 days to 10 days in a pilot I ran.
- "Who owns it?" I built the LLM workflow and the runbooks around the tool. The other practice leads work on improving the AWS tool's configuration.

### Related facts

- **Timing:** I delivered the three AI threat models between April and August 2026 (my Staff Consultant title dates from February 2026); the appointment to lead came after they succeeded. They were my own delivery as the assessor, not TO work.
- **What I lead:** threat modelling, secure design review and architecture review ("architecture risk analysis" and "architecture review" are the same thing). The methodology is established on STRIDE and OWASP Risk Rating for what I have delivered so far.
- **Practice TO work:** I am both practice lead and TO for assessments in the practice. My manager assigns me as TO, and assigns an assessor from another team, whenever there is a new assessment. As TO I review the deliverables, ensure the assessors understand and execute the methodology, and own the scope of each engagement (what is in or out of a threat model). Since October 2026 I have been assigned as TO for a secure design review assessment; for one threat modelling assessment I provided the scope of work, and no TO assignment has been made for it yet.
- **Limits:** the TO work is a few days per assessment, on top of the bank team of 4 (B24) and separate from the team of 8 (S09). It is not line management, and for these assessments my feedback does not feed the assessors' performance reviews (unlike the bank teams in S09).
- **Documentation I wrote:** the methodology is a written document, template and checklist in Confluence, used by other assessors on other accounts. After my appointment I also authored secure-design-review guidance in Confluence: how to scope an SDR, how to execute one, and how to apply secure remediation practices (authentication, authorisation, JWTs, input validation, API security), used on other accounts for the SDR/TM offering. No page count recorded. As TO I sign off on engagement scope and review deliverables across Bangalore delivery (CV B05). I have run internal sessions on threat modelling and secure design for colleagues, not for stakeholders (no headcount recorded).
- **Sign-off:** my manager appointed me practice lead; his manager is the director, who signed off the service line, not the methodology.

## [S11] Thick-client research at Lucideus

**Situation:** At Lucideus the company wanted to expand its thick-client security offering, and it identified me to do the research.

**Task:** Research thick-client security and write the white paper.

**Action:** I did the research and wrote the paper: the methodology, insecure patterns, best practices and mitigation techniques.

**Result:** The paper led to runbooks, guidance, controls and remediations, which the company used to construct the thick-client service line.

### Also at Lucideus

- **Testing:** I delivered on-site web, API and network penetration testing for banking clients; the CV's networking fundamentals (HTTP, DNS, TCP/IP) come from that work.
- **OWASP Top 10 workshop:** I trained client developers by running workshops. The contract was expiring and many findings were still open, because the developers did not understand the technical side of the vulnerabilities and kept applying mitigations that failed. About 50 developers from multiple teams were involved (50 is the workshop figure) and I was on site, so my manager asked me to run a workshop with Q&A, so that everyone received the same knowledge and could close out the outstanding items together.

### Private note

Context for reviewers, never copied into the CV or letters: the gap between Lucideus (Jul 2019) and UltraViolet Cyber (Jun 2021) includes a year out (a 'drop year') because I was sick. If asked, answer briefly and factually.

## [S12] Open-source projects: OSS and job-radar

**OSS:** a secure code review methodology for tracing data flows, business logic and exploit chains, built around an open-source VS Code extension. I also submitted a code fix for a known issue in the extension.

**job-radar:** an open-source job-search assistant that runs through Claude Code, finding roles, scoring fit, tailoring CVs and cover letters and tracking applications.

**Intent behind both:** to reduce the effort of repeatable work and triage time, and to keep the results consistent.

**Automation interest:**

- I am a keen fan of workflow automation and integration platforms (iPaaS), and the simplicity of no-code workflow orchestration appeals to me.
- I have spent many hours automating tasks in my own life: to-dos (Trello), note taking (Obsidian), LLM assistants (Claude) and calendars, connected into an automation tailored for convenience.
- It shows in projects built for personal goals: job-radar (above); nexus, a private repo, a gamified personal productivity engine built as a Trello Power-Up in TypeScript, with its own Claude Code automation pipeline (hooks, skills, git hooks, a plugin); and SuBot (https://github.com/vizkov/SuBot), a public design-only repo for an AI application security assistant that normalises scanner output, reasons over it with AI and needs a human to approve every action (never built or run).

## [S13] Logged tokens and the shared-responsibility gap

**Themes:** Ownership gaps between teams, challenging a fix, cloud shared responsibility.

**Situation:**

- An AI-assisted pentest report flagged a payments service for insecure log storage: its JWT access tokens were logged to CloudWatch Logs, and the report built multiple attack chains from them.
- The application team deferred the fix to the platform team as outside their scope and ownership.
- The same pattern recurred across AI-assisted pentest reports on sensitive data (PII as well as JWTs), and I set validation, redaction and detection controls for it (CV B33); the CloudWatch case below is the worked example. No count or other cases recorded.
- Which engagement and when are not recorded beyond my Consultant years (Feb 2024 to Jan 2026, per the CV).

**Task:** Get the finding properly closed, not just closed on paper.

**Action:**

- The platform team added a customer-managed KMS key (CMK) to the log group and sent the fix for revalidation.
- In revalidation I showed that a threat actor could still fetch and decrypt the logs in the console.
- I recommended token redaction at the service layer and automatic detection of tokens in logs, and set validation, redaction and detection controls for sensitive data (PII, JWTs) more widely.

**Result:** Both were implemented (by the teams; I recommended and revalidated).

**Lesson:** Encryption at rest does not fix data that should not be logged at all, and an ownership gap between application and platform teams hides findings.
