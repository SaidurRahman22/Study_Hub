import { Icon } from '@iconify/react';
import { useState } from 'react';
import {
  newId,
  ObjectListField,
  PageHead,
  PublishNotice,
  Row,
  SaveBar,
  Section,
  StringListField,
  TextAreaField,
  TextField,
} from 'src/content/fields';
import { useContentStore } from 'src/content/store';
import { Button } from 'src/components/ui/button';
import { Input } from 'src/components/ui/input';
import { Label } from 'src/components/ui/label';

/* Legal & compliance editor, drives content.legal: the business facts the
 * policies fill in automatically, then every one of the six documents in
 * full (title, summary, and each numbered section with its paragraphs,
 * bullet list and table). One document is open at a time. */

const DOCS: { key: string; label: string; href: string }[] = [
  { key: 'privacy', label: 'Privacy policy', href: '/privacy' },
  { key: 'terms', label: 'Terms of service', href: '/terms' },
  { key: 'refunds', label: 'Refund policy', href: '/refunds' },
  { key: 'complaints', label: 'Complaints procedure', href: '/complaints' },
  { key: 'cookies', label: 'Cookie notice', href: '/cookies' },
  { key: 'dataProcessing', label: 'Data processing statement', href: '/data-processing' },
];

type LegalTable = { columns: string[]; rows: string[][] };
type LegalSection = {
  id: string;
  heading: string;
  body: string[];
  list?: string[];
  table?: LegalTable;
};

export default function LegalPage() {
  const { read } = useContentStore();
  const [docKey, setDocKey] = useState(DOCS[0].key);
  const doc = DOCS.find((d) => d.key === docKey) ?? DOCS[0];
  const base = `legal.documents.${doc.key}`;

  return (
    <>
      <PageHead
        title="Legal & compliance"
        subtitle="The business details the policies quote, and the full text of the six legal documents."
        previewUrl={doc.href}
      />
      <PublishNotice />

      <Section
        title="Business details"
        note="Fills every [TRADE LICENCE NUMBER] in the policies and the footer. Leave the [BRACKETS] in until you have the real value."
      >
        <Row>
          <TextField
            label="Trade licence number"
            path="legal.tradeLicence"
            hint="Fills [TRADE LICENCE NUMBER] in the policies; the footer shows it once it is a real number."
          />
          <TextField
            label="BIN / TIN"
            path="legal.binNumber"
            hint="Fills [BIN/TIN NUMBER] in the policies; the footer shows it beside the trade licence."
          />
        </Row>
        <Row>
          <TextField
            label="Company registration number"
            path="legal.companyRegistration"
            hint="Fills [COMPANY REGISTRATION NUMBER] in the policies."
          />
          <TextField
            label="Date first published"
            path="legal.firstPublished"
            hint="Fills [DATE OF FIRST PUBLICATION], e.g. 1 December 2026."
          />
        </Row>
        <Row>
          <TextField
            label="Consultancy fee"
            path="legal.consultancyFee"
            hint="Fills [CONSULTANCY FEE AMOUNT] in the terms and refund policy, e.g. BDT 25,000."
          />
          <TextField
            label="Notice period"
            path="legal.noticePeriod"
            hint="Fills [NOTICE PERIOD] in the terms and the data processing statement, e.g. 14 days."
          />
        </Row>
        <TextField
          label="Last updated"
          path="legal.lastUpdated"
          hint="Shown at the top of every legal page. Written out, e.g. 1 November 2026."
        />
      </Section>

      <Section
        title="Data contact"
        note="The person a visitor writes to about their personal information. Shown in the footer, and filled into every policy that names them."
      >
        <Row>
          <TextField label="Name" path="legal.dataContact.name" hint="Fills [DATA CONTACT NAME] in the policies and shows in the footer." />
          <TextField
            label="Job title"
            path="legal.dataContact.role"
            hint="Fills [DATA CONTACT JOB TITLE] in the policies."
          />
        </Row>
        <Row>
          <TextField label="Email" path="legal.dataContact.email" hint="Fills [DATA CONTACT EMAIL] in the policies and shows in the footer." />
          <TextField label="Phone" path="legal.dataContact.phone" hint="Fills [DATA CONTACT PHONE] in the policies." />
        </Row>
      </Section>

      <Section
        title="The documents"
        note="Pick a document, then edit its title, summary and sections. Words in [SQUARE CAPITALS] are placeholders: the ones under Business details fill in by themselves; any other stays highlighted on the site until you replace it with the real wording."
      >
        <div
          role="tablist"
          aria-label="Legal documents"
          className="flex flex-wrap gap-2"
        >
          {DOCS.map((d) => {
            const count = ((read(`legal.documents.${d.key}.sections`) as unknown[]) ?? []).length;
            const on = d.key === doc.key;
            return (
              <Button
                key={d.key}
                type="button"
                role="tab"
                aria-selected={on}
                variant={on ? 'default' : 'outline'}
                size="sm"
                onClick={() => setDocKey(d.key)}
              >
                {d.label}
                <span className="ml-1.5 opacity-70">({count})</span>
              </Button>
            );
          })}
        </div>

        <div key={doc.key} className="flex flex-col gap-5 border-t border-ld pt-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-foreground">{doc.label}</h3>
            <a
              href={doc.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
            >
              Open {doc.href}
              <Icon icon="solar:arrow-right-up-linear" width={14} />
            </a>
          </div>
          <TextField
            label="Title"
            path={`${base}.title`}
            hint="The page heading, and the link name under Other documents."
          />
          <TextAreaField
            label="Summary"
            path={`${base}.summary`}
            rows={3}
            hint="The short paragraph under the heading."
          />
          <ObjectListField<LegalSection>
            label="Sections"
            path={`${base}.sections`}
            noun="section"
            note="Numbered in this order on the page and in its contents list. Each section has paragraphs, and can also have a bullet list and a table."
            min={1}
            newItem={() => ({ id: newId('section'), heading: '', body: [''] })}
            titleOf={(s, i) => `${i + 1}. ${s.heading || 'New section'}`}
            render={(sb) => <SectionFields base={sb} />}
          />
        </div>
      </Section>

      <SaveBar />
    </>
  );
}

function SectionFields({ base }: { base: string }) {
  const { read } = useContentStore();
  const id = (read(`${base}.id`) as string) ?? '';
  return (
    <>
      <div>
        <Label>Link name</Label>
        <p className="mt-2 rounded-md border border-ld bg-muted px-3 py-2 font-mono text-sm">
          #{id}
        </p>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Fixed: links to this section end in #{id}, so it does not change.
        </p>
      </div>
      <TextField label="Heading" path={`${base}.heading`} />
      <StringListField
        label="Paragraphs"
        path={`${base}.body`}
        noun="paragraph"
        multiline
        hint="Each box is one paragraph, shown in this order."
      />
      <StringListField
        label="Bullet list (optional)"
        path={`${base}.list`}
        noun="bullet"
        multiline
        hint="Shown under the paragraphs. Leave empty for no list."
      />
      <TableEditor path={`${base}.table`} />
    </>
  );
}

/** The optional table under a section: column headings and rows of cells,
 *  kept the same width so every row has one cell per column. */
function TableEditor({ path }: { path: string }) {
  const { read, update } = useContentStore();
  const table = read(path) as LegalTable | undefined;

  if (!table) {
    return (
      <div>
        <Label>Table (optional)</Label>
        <div className="mt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => update(path, { columns: ['Column 1', 'Column 2'], rows: [['', '']] })}
          >
            <Icon icon="solar:add-circle-linear" width={16} className="mr-1.5" />
            Add a table
          </Button>
        </div>
      </div>
    );
  }

  const columns = table.columns ?? [];
  const rows = table.rows ?? [];
  const setTable = (next: LegalTable) => update(path, next);
  const width = columns.length;

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <Label>Table</Label>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            if (window.confirm('Remove this table? You can still Discard before saving.')) {
              update(path, undefined);
            }
          }}
        >
          <Icon icon="solar:trash-bin-trash-linear" width={16} className="mr-1.5 text-error" />
          Remove table
        </Button>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        The first row is the column headings. On a phone the table scrolls sideways.
      </p>
      <div className="mt-2 overflow-x-auto rounded-lg border border-ld">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              {columns.map((c, ci) => (
                <th key={ci} className="min-w-[10rem] border-b border-ld p-2 align-top">
                  <div className="flex items-center gap-1">
                    <Input
                      aria-label={`Column ${ci + 1} heading`}
                      value={c}
                      className="font-semibold"
                      onChange={(e) =>
                        setTable({
                          columns: columns.map((x, j) => (j === ci ? e.target.value : x)),
                          rows,
                        })
                      }
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove column ${ci + 1}`}
                      disabled={width <= 1}
                      onClick={() =>
                        setTable({
                          columns: columns.filter((_, j) => j !== ci),
                          rows: rows.map((r) => r.filter((_, j) => j !== ci)),
                        })
                      }
                    >
                      <Icon icon="solar:close-circle-linear" width={16} />
                    </Button>
                  </div>
                </th>
              ))}
              <th className="w-10 border-b border-ld" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri}>
                {columns.map((_, ci) => (
                  <td key={ci} className="border-b border-ld p-2 align-top">
                    <textarea
                      aria-label={`Row ${ri + 1}, ${columns[ci] || `column ${ci + 1}`}`}
                      rows={2}
                      className="w-full rounded-md border border-ld bg-transparent px-2 py-1.5 text-sm"
                      value={row[ci] ?? ''}
                      onChange={(e) =>
                        setTable({
                          columns,
                          rows: rows.map((r, j) =>
                            j === ri
                              ? columns.map((__, k) => (k === ci ? e.target.value : (r[k] ?? '')))
                              : r
                          ),
                        })
                      }
                    />
                  </td>
                ))}
                <td className="border-b border-ld p-1 align-top">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove row ${ri + 1}`}
                    onClick={() => setTable({ columns, rows: rows.filter((_, j) => j !== ri) })}
                  >
                    <Icon icon="solar:trash-bin-trash-linear" width={16} className="text-error" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setTable({ columns, rows: [...rows, columns.map(() => '')] })}
        >
          <Icon icon="solar:add-circle-linear" width={16} className="mr-1.5" />
          Add row
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            setTable({
              columns: [...columns, `Column ${width + 1}`],
              rows: rows.map((r) => [...r, '']),
            })
          }
        >
          <Icon icon="solar:add-circle-linear" width={16} className="mr-1.5" />
          Add column
        </Button>
      </div>
    </div>
  );
}
