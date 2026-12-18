import React from 'react';
import { Link } from 'react-router-dom';
import {
  LegalCallout,
  LegalDocumentLayout,
  LegalSection,
  LegalSubheading,
  Placeholder,
  type LegalTocItem,
} from '../../../components/LegalDocumentLayout';

const TOC: LegalTocItem[] = [
  { id: 'overview', label: '1. Overview & Scope' },
  { id: 'request-account-deletion', label: '2. How to Request Account Deletion' },
  { id: 'request-personal-deletion', label: '3. Requesting Deletion of Personal Data' },
  { id: 'invoices-business-records', label: '4. What Happens to Invoices & Business Records' },
  { id: 'legal-retention', label: '5. Information Retained for Legal Obligations' },
  { id: 'timelines', label: '6. Processing Timelines' },
  { id: 'termination-effect', label: '7. What Happens on Account Termination' },
  { id: 'contact', label: '8. How to Contact ARROSA' },
];

export const DataDeletionPage: React.FC = () => {
  return (
    <LegalDocumentLayout
      title="Data Deletion & Account Termination Policy"
      metaTitle="Data Deletion & Account Termination Policy — ARROSA"
      metaDescription="How to request deletion of your ARROSA account or personal information, what happens to invoices and business records, expected timelines, and Indian statutory retention rules."
      eyebrow="Account & Data Lifecycle"
      summary="Explains how ARROSA users can request account termination or deletion of personal data, how workspace invoices and uploaded files are handled, and when legal retention obligations apply in India."
      lastUpdated="17 December 2026"
      effectiveNote="Effective Date: [Insert Effective Date]"
      toc={TOC}
    >
      <LegalCallout variant="warning" title="Export Your Records Before Requesting Account Deletion">
        <p>
          Indian GST and tax laws generally require businesses to preserve invoices and books of
          account for several years. Before requesting account deletion, please export all your
          invoices (PDF) and financial reports (CSV/PDF) from your ARROSA workspace. Once purged,
          workspace records cannot be recovered.
        </p>
      </LegalCallout>

      <LegalSection id="overview" number="1" title="Overview and Scope">
        <p>
          This Data Deletion &amp; Account Termination Policy applies to registered accounts on ARROSA,
          operated by <Placeholder>[Insert Legal Entity Name]</Placeholder>. It explains how you
          may request closure of your account or erasure of personal information, what happens to
          your workspace records, and the statutory exceptions under Indian law where immediate or
          complete erasure may not be possible.
        </p>
      </LegalSection>

      <LegalSection id="request-account-deletion" number="2" title="How Users Can Request Account Deletion">
        <p>
          Because ARROSA does not currently provide a one-click self-service &ldquo;Delete
          Account&rdquo; button inside Account Settings, account deletion requests are processed via
          verified email request to prevent accidental or unauthorised loss of financial records:
        </p>
        <ol className="list-decimal pl-5 space-y-2">
          <li>
            <strong>Back up your data first:</strong> Sign in to your ARROSA account and download PDF
            copies of your invoices, copies of uploaded expense receipts, and CSV/PDF reports from the
            Reports section.
          </li>
          <li>
            <strong>Submit your request:</strong> Send an email from your{' '}
            <strong>registered ARROSA email address</strong> to{' '}
            <a
              href="mailto:arrosa.co@gmail.com"
              className="text-[#4F9B79] font-medium hover:underline"
            >
              arrosa.co@gmail.com
            </a>{' '}
            with the subject line <code className="text-xs bg-[#F7F9FC] px-1.5 py-0.5 rounded border border-[#E5EAF0]">Account Deletion Request</code>.
          </li>
          <li>
            <strong>Verification:</strong> Include your full name and business name (if configured).
            We may ask for reasonable verification before executing irreversible deletion.
          </li>
        </ol>
      </LegalSection>

      <LegalSection
        id="request-personal-deletion"
        number="3"
        title="How Users Can Request Deletion of Personal Information"
      >
        <p>
          If you wish to delete or correct specific personal or workspace items without closing your
          entire account:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>In-App Controls:</strong> You can directly delete individual draft/unneeded
            invoices, expense entries, or customers (where not linked to existing invoices) inside
            the ARROSA interface, or update your personal name and business profile fields.
          </li>
          <li>
            <strong>Written Request:</strong> For personal data that cannot be removed directly in
            the interface, write to{' '}
            <a
              href="mailto:arrosa.co@gmail.com"
              className="text-[#4F9B79] font-medium hover:underline"
            >
              arrosa.co@gmail.com
            </a>{' '}
            specifying the data you wish to have erased. Note that certain core account fields
            (such as your login email) are strictly required to keep an account active; deleting them
            requires closing the account.
          </li>
          <li>
            <strong>Customer Requests Received by You:</strong> If one of your own customers asks
            you to delete their personal data, you are responsible for evaluating whether you can
            remove or update their record in ARROSA versus retaining statutory GST/tax invoices under
            Indian tax laws.
          </li>
        </ul>
      </LegalSection>

      <LegalSection
        id="invoices-business-records"
        number="4"
        title="What Happens to Invoices, Customer Records, and Business Data"
      >
        <p>When a verified account deletion request is completed:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            Your user profile, business profile, customer directory, invoices, invoice line items,
            payment logs, expenses, notifications, and password reset records associated with your{' '}
            <code className="text-xs">user_id</code> are scheduled for deletion or irreversible
            anonymisation from our active database (subject to Section 5).
          </li>
          <li>
            Uploaded files linked to your workspace—such as your business logo and expense receipt
            attachments—are removed from active upload storage.
          </li>
          <li>
            Your <code className="text-xs">arrosa_session</code> authentication is invalidated and you
            will no longer be able to sign in.
          </li>
        </ul>
        <p className="text-[#758092]">
          Note regarding the public Demo Workspace (<code className="text-xs">demo@arrosa.in</code>):
          Demo data is shared demonstration data maintained by ARROSA and is not personal account
          data.
        </p>
      </LegalSection>

      <LegalSection
        id="legal-retention"
        number="5"
        title="Information That May Need to Be Retained for Legal Obligations"
      >
        <p>
          ARROSA cannot promise immediate or absolute zero-trace deletion in every circumstance.
          Certain records or logs may be retained after account closure only for as long as strictly
          necessary to satisfy legal, regulatory, security, or dispute-resolution obligations under
          Indian law:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Tax &amp; Accounting Compliance (Where Applicable to ARROSA):</strong> If you
            have paid subscription fees or commercial billing transactions with ARROSA, ARROSA must
            retain its own tax invoices, accounting ledgers, and payment records for statutory
            periods—for example, at least <strong>72 months (6 years)</strong> from the due date of
            the annual return under <strong>Section 36 of the CGST Act, 2017</strong> (and up to 1
            year after final disposal of any ongoing appeal/proceeding), as well as applicable
            retention periods under the <strong>Income-tax Act, 1961</strong> and{' '}
            <strong>Companies Act, 2013</strong> (where applicable).
          </li>
          <li>
            <strong>User&apos;s Own Statutory Tax Retention:</strong> Note that under Section 36 of
            the CGST Act, 2017, <em>you</em> (if registered under GST) are legally responsible for
            retaining your own issued invoices and books of account for at least 72 months. Deleting
            your ARROSA account does not relieve you of your statutory tax record-keeping duties.
          </li>
          <li>
            <strong>Legal Claims, Fraud Prevention &amp; Lawful Orders:</strong> Security audit logs,
            grievance logs, or records subject to an active dispute, chargeback, investigation, or
            lawful order from an Indian court, police authority, or regulatory agency (including the
            Data Protection Board of India or CERT-In).
          </li>
          <li>
            <strong>Encrypted Backups:</strong> Residual copies contained in automated encrypted
            system backups are isolated from active production access and are automatically purged or
            overwritten on our standard backup rotation schedule.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="timelines" number="6" title="How Long Deletion Requests May Take">
        <p>Once you submit a valid deletion request:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Acknowledgement:</strong> We aim to acknowledge receipt within{' '}
            <Placeholder>[Insert Acknowledgement SLA, e.g., 3–5 business days]</Placeholder>.
          </li>
          <li>
            <strong>Active System Deletion:</strong> Following identity verification, deletion or
            anonymisation from active workspace systems is typically completed within{' '}
            <Placeholder>[Insert Processing Window, e.g., 15–30 calendar days]</Placeholder>.
          </li>
          <li>
            <strong>Backup Purge Cycle:</strong> Encrypted disaster-recovery backups (if enabled)
            expire and overwrite within{' '}
            <Placeholder>[Insert Backup Retention Window, e.g., 30–90 days]</Placeholder>.
          </li>
        </ul>
        <p>
          Where the substantive rules of the Digital Personal Data Protection Act, 2023 and DPDP
          Rules, 2025 come into full effect (scheduled for 13 May 2027), deletion and grievance
          timelines will also meet or exceed statutory timelines prescribed thereunder.
        </p>
      </LegalSection>

      <LegalSection id="termination-effect" number="7" title="What Happens When an Account Is Terminated">
        <p>
          Whether an account is terminated at your request or suspended/terminated by ARROSA for a
          material breach of our{' '}
          <Link to="/terms" className="text-[#4F9B79] font-medium hover:underline">
            Terms &amp; Conditions
          </Link>
          :
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Your access to the ARROSA dashboard, invoices, customer records, and APIs ceases;</li>
          <li>Active login sessions are terminated;</li>
          <li>
            Where termination is initiated by ARROSA for reasons other than severe fraud, illegality,
            or security threats, we will endeavour (where permitted by law) to provide a reasonable
            prior notice window—such as <Placeholder>[Insert Export Notice Window, e.g., 15 or 30 days]</Placeholder>—for
            you to export your invoices and reports; and
          </li>
          <li>
            Upon expiry of any notice window or completion of deletion, workspace data is purged
            subject only to Section 5 legal retention rules.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="contact" number="8" title="How Users Can Contact ARROSA">
        <LegalSubheading>Deletion &amp; Privacy Support Channel</LegalSubheading>
        <ul className="space-y-1.5">
          <li>
            <strong>Operator:</strong> <Placeholder>[Insert Legal Entity Name]</Placeholder>
          </li>
          <li>
            <strong>Privacy / Deletion Requests Email:</strong>{' '}
            <a
              href="mailto:arrosa.co@gmail.com"
              className="text-[#4F9B79] font-medium hover:underline"
            >
              arrosa.co@gmail.com
            </a>
          </li>
          <li>
            <strong>Grievance Officer:</strong>{' '}
            <Placeholder>[Insert Grievance Officer Name &amp; Designation]</Placeholder> (
            <a
              href="mailto:arrosa.co@gmail.com"
              className="text-[#4F9B79] font-medium hover:underline"
            >
              arrosa.co@gmail.com
            </a>
            )
          </li>
          <li>
            <strong>Registered Address:</strong>{' '}
            <Placeholder>[Insert Full Registered Office Address, India]</Placeholder>
          </li>
          <li>
            <strong>Online Contact Form:</strong>{' '}
            <Link to="/contact" className="text-[#4F9B79] font-medium hover:underline">
              ARROSA Contact Page
            </Link>
          </li>
        </ul>
      </LegalSection>
    </LegalDocumentLayout>
  );
};
