# Architecture rules

- Apply CSP in the server entry, including errors, with per-response hashes for generated inline bootstrap scripts and no shared HTML caching; only this project's editor previews may be framed by trusted Lovable origins, so published pages reject third-party framing without breaking hydration.

- EBIT/EBITDA formulas resolve company overrides before tenant defaults, with company-isolated request caches, so account-specific addbacks never change other companies.

- Diary participant allocation creates company-scoped individual accounts and identity mappings; resolve company participants before tenant defaults across both balance-sheet sides so shared numeric codes cannot inherit another company's group.

- ECD-applied monthly and opening balances already store destination codes; use origem_ecd to bypass diary de-para translation, preventing numeric code collisions and double reclassification.

- Diary account inspection uses company-authorized paginated aggregates and resolves company mappings before tenant defaults; ECD codes are excluded from diary range inference to avoid reclassifying unrelated charts.
- Diary discrepancy filters run before pagination; direct edits require tenant management and save company-scoped exact mappings, including for standard-plan companies, so corrections never change other companies' charts.
- Imported CSV opening trial balances contribute only patrimonial rows to accumulated statements because their prior result is already in equity; retained source rows remain available for audit, while ECD openings retain their own semantics.

- Only synthetic accounts are classified as calculated closing totals by .98/.99 segments; analytical accounts retain their ledger movements, so ordinary expense codes cannot disappear from DRE or indicators.

- Calculated DRE cost components reuse indicator expressions with stable semantic keys and company-over-tenant precedence; visibility is presentation-only and never changes ledger totals or formula inputs.

- Public demo routes reuse exported client BI screens and the BI query adapter, which substitutes allowlisted bundled fictional data and isolates query/storage keys; never execute private queries, auth, AI calls or mutations in demo mode, so client visual changes propagate without publishing real ledger data.

- Statement exports receive a snapshot from StatementTable so visible columns, analysis, grouping and hierarchy match the consulted view; PDFs navigate between fixed detail views with internal links rather than viewer-dependent JavaScript.

- Executive reports reuse the BI statement and indicator engines, with calendar-based coverage and explicit missing periods, so PDFs never invent data or diverge from the company ledger.
- Executive report presentation filters and snapshot-derived indicators live in a browser-safe tested adapter, keeping PDF selection independent of ledger calculations and compatible with saved drafts.
- Executive reports persist separate accounting and managerial BI snapshots when effective adjustments exist; the browser-safe comparison adapter joins their rows and computes differences without mutating either ledger view.
- The executive PDF renderer uses locally bundled approved-reference fonts and client-side generation, preserving editable drafts and avoiding native server PDF dependencies.- Users may belong to several tenants via tenant_usuarios; profiles.tenant_id is the active tenant switched by alternar_tenant_ativo, so existing RLS (get_my_tenant_id) keeps isolating data unchanged.
- ECD encerramento entries are dropped whole (result and equity legs) both in saldos_mensais and in the materialized diário; the year's result reaches PL only through the Balance Sheet calculation, so December always balances.
- Plano Padrão reclassification goes through mover_grupo_plano (moves descendants, DFC links, de-para rules and opening balances together) and revisar_hierarquia_plano (parent/level derived from classificação).

- Accounting opening snapshots reset only accounting movements; managerial adjustments accumulate separately without openings, so ECD refreshes never erase either adjustment leg or prior-year managerial results.
- Balance consistency validates every available month and each view independently using the displayed statement engine; missing or invalid totals never count as balanced and cent-level discrepancies cannot cancel across months.
- Intra-year accounting opening snapshots replace the preceding accounting result in BP; include any result retained in that snapshot and subsequent movements, while managerial adjustments remain independent, preventing duplicate profit after split ECD files.
- ECD participants use company-scoped identities preserving the full source code; preserve explicit mappings and source analytical granularity, so suffix collisions and shared aggregate templates cannot merge unrelated participants.
- DRE presentation rows come from estrutura_padrao keyed by plan classification; tenants whose plan uses different accumulator codes (e.g. Beltrami 3.90.99) get their own estrutura rows instead of code branches.
- Diary participant groups follow the client's own trial balance when its codes overlap the default ranges; such allocations are saved as manual so divergence reprocessing preserves them.
- Authorization derives the active tenant role from tenant_usuarios before legacy user_roles, reserves global administration to the approved master accounts, and reinforces manager-only writes with table triggers so security-definer routines cannot bypass tenant or client boundaries.
- The shared tenant/company write trigger returns OLD after authorizing DELETE and NEW otherwise; returning NEW on DELETE silently skips authorized cleanup and leaves stale ECD destinations duplicated.
- Client permissions live in usuario_permissoes per tenant (missing row = enabled) and gate BI navigation, pages, view toggles and exports; data isolation still relies on RLS, never on these flags.
- Client consultation functions inherit permissions within one tenant; individual overrides take precedence, effective permissions are resolved for the authenticated active membership, and function assignments never grant administrative roles or company access.
- Large ECD file deletion removes ECD child rows in authorized batches before deleting the import, and child-row guards accept cascade deletes after the parent guard, avoiding timeouts without weakening access checks.
- ECD closure inspection is callable by authenticated users only after internal tenant and company management checks, because the client application pipeline calls it directly and blanket revocation blocks authorized imports.
- Break-even analysis categorises result accounts per account code (company allocation in alocacao_gasto_empresa > DRE structure > plan fixo/variável > name inference) and computes on net revenue with IR/CSLL and other income outside fixed/variable costs; one tested pure engine feeds the screen so company attributions never change the tenant plan or other companies.
