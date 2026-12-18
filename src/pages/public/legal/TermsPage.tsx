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
  { id: 'introduction', label: '1. Introduction & Acceptance' },
  { id: 'eligibility', label: '2. Eligibility to Use ARROSA' },
  { id: 'registration', label: '3. Account Registration' },
  { id: 'security', label: '4. Account Security & Passwords' },
  { id: 'permitted-use', label: '5. Permitted Use of the Platform' },
  { id: 'prohibited-use', label: '6. Prohibited Activities & Misuse' },
  { id: 'user-responsibilities', label: '7. User Responsibilities' },
  { id: 'invoicing', label: '8. Invoice Generation & Accuracy' },
  { id: 'customer-business-data', label: '9. Customer & Business Information' },
  { id: 'payment-tracking', label: '10. Payment Tracking Limitations' },
  { id: 'analytics-ai', label: '11. Financial Information & Analytics' },
  { id: 'ip-rights', label: '12. Intellectual Property Rights' },
  { id: 'availability', label: '13. Platform Availability & Maintenance' },
  { id: 'third-party', label: '14. Third-Party Services' },
  { id: 'termination', label: '15. Suspension & Termination' },
  { id: 'liability', label: '16. Limitation of Liability' },
  { id: 'indemnification', label: '17. Indemnification' },
  { id: 'changes', label: '18. Changes to These Terms' },
  { id: 'governing-law', label: '19. Governing Law & Jurisdiction' },
  { id: 'contact', label: '20. Contact Information' },
];

export const TermsPage: React.FC = () => {
  return (
    <LegalDocumentLayout
      title="Terms & Conditions"
      metaTitle="Terms & Conditions — ARROSA"
      metaDescription="Terms and Conditions governing use of ARROSA, the Indian business management platform for invoicing, customer records, payment tracking, expense management, and analytics."
      eyebrow="Legal Agreement"
      summary="These Terms & Conditions govern your access to and use of the ARROSA platform, including GST invoicing, customer ledgers, manual payment tracking, expense logging, financial reporting, and optional AI insights."
      lastUpdated="17 December 2026"
      effectiveNote="Effective Date: [Insert Effective Date]"
      toc={TOC}
    >
      <LegalCallout variant="green" title="Key Principle: You Control and Verify Your Business Records">
        <p>
          ARROSA is a software workspace that organises the business, customer, invoice, payment,
          and expense data you enter. You remain solely responsible for verifying the accuracy of
          every GSTIN, tax rate, invoice total, payment entry, and statutory tax filing.
        </p>
      </LegalCallout>

      <LegalSection id="introduction" number="1" title="Introduction and Acceptance of Terms">
        <p>
          Welcome to <strong>ARROSA</strong> (&ldquo;Platform&rdquo;, &ldquo;Service&rdquo;), a
          web-based business management platform operated by{' '}
          <Placeholder>[Insert Legal Entity Name]</Placeholder> (&ldquo;ARROSA&rdquo;,
          &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;), having its principal office at{' '}
          <Placeholder>[Insert Registered Office Address, India]</Placeholder>.
        </p>
        <p>
          ARROSA is built primarily for Indian small businesses, shop owners, freelancers,
          wholesalers, agencies, and service providers to create invoices, maintain customer
          records, record payments, track expenses, and view financial summaries.
        </p>
        <p>
          By registering for an account, clicking &ldquo;I Agree&rdquo; during sign-up, or
          accessing or using the Platform, you enter into a legally binding electronic contract
          with us within the meaning of the <strong>Indian Contract Act, 1872</strong> and{' '}
          <strong>Section 10A of the Information Technology Act, 2000</strong>. Your use of ARROSA
          is also subject to our{' '}
          <Link to="/privacy" className="text-[#4F9B79] font-medium hover:underline">
            Privacy Policy
          </Link>
          ,{' '}
          <Link to="/cookies" className="text-[#4F9B79] font-medium hover:underline">
            Cookie Policy
          </Link>
          ,{' '}
          <Link to="/disclaimer" className="text-[#4F9B79] font-medium hover:underline">
            Disclaimer
          </Link>
          , and{' '}
          <Link to="/data-deletion" className="text-[#4F9B79] font-medium hover:underline">
            Data Deletion &amp; Account Termination Policy
          </Link>
          . If you do not agree to these Terms, please do not register or use ARROSA.
        </p>
      </LegalSection>

      <LegalSection id="eligibility" number="2" title="Eligibility to Use ARROSA">
        <p>To use ARROSA, you must:</p>
        <ul className="list-disc pl-5 space-y-1.5 text-[#182230]">
          <li>
            Be at least <strong>18 years of age</strong> and otherwise competent to enter into a
            binding contract under Section 11 of the Indian Contract Act, 1872; and
          </li>
          <li>
            If you are registering on behalf of a sole proprietorship, partnership firm, LLP,
            private limited company, HUF, or other entity, have valid legal authority to bind that
            organisation to these Terms (in which case &ldquo;you&rdquo; refers to both you
            individually and that organisation).
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="registration" number="3" title="Account Registration and Responsibilities">
        <p>
          Access to ARROSA&apos;s workspace features requires creating an account with your full
          name, a valid email address, and a password, followed by configuring your Business Profile
          (such as business name, owner name, phone, address, state, PIN code, and optional GSTIN,
          bank details, or UPI ID).
        </p>
        <p>
          You agree to provide truthful, current, and complete information during registration and
          keep your Business Profile and Settings updated. Each registered user receives an isolated
          workspace; data entered into your account is separated from other user accounts.
        </p>
        <p>
          <strong>Demo Workspace Notice:</strong> ARROSA also provides a shared demonstration account
          (<code className="text-xs bg-[#F7F9FC] px-1.5 py-0.5 rounded border border-[#E5EAF0]">demo@arrosa.in</code>)
          loaded with sample business data. Do not enter real, confidential, or sensitive personal or
          customer records into the Demo Workspace.
        </p>
      </LegalSection>

      <LegalSection id="security" number="4" title="Account Security and Password Protection">
        <p>
          You are responsible for safeguarding your login credentials and all activity conducted
          under your account. Your password is stored in cryptographically hashed form on our
          backend servers and authenticated sessions are maintained using a signed HTTP-only
          session cookie (<code className="text-xs bg-[#F7F9FC] px-1.5 py-0.5 rounded border border-[#E5EAF0]">arrosa_session</code>).
        </p>
        <p>
          You must choose a strong password, avoid sharing credentials with unauthorised persons,
          and sign out when using shared devices. If you suspect unauthorised access, credential
          compromise, or suspicious activity, notify us immediately via{' '}
          <a
            href="mailto:arrosa.co@gmail.com"
            className="text-[#4F9B79] font-medium hover:underline"
          >
            arrosa.co@gmail.com
          </a>
          . We are not liable for loss
          caused by your failure to protect your credentials.
        </p>
      </LegalSection>

      <LegalSection id="permitted-use" number="5" title="Permitted Use of the Platform">
        <p>
          Subject to these Terms, ARROSA grants you a limited, non-exclusive, non-transferable,
          revocable right to access and use the Platform for internal business management and
          record-keeping, specifically using the features available on ARROSA:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Configuring your Business Profile, invoice prefix, currency, and default GST settings;</li>
          <li>Creating and managing customer records, billing addresses, states, and GSTINs;</li>
          <li>Drafting, editing, issuing (marking as sent), and exporting GST or non-GST A4 PDF invoices;</li>
          <li>Manually recording invoice payments across supported modes (UPI, Cash, Bank Transfer, Cheque, Other);</li>
          <li>Logging business expenses across categories and uploading supporting receipt files;</li>
          <li>Viewing live dashboard metrics, financial reports, and exporting CSV or PDF reports; and</li>
          <li>Querying the AI Financial Assistant (when configured by the Platform operator).</li>
        </ul>
      </LegalSection>

      <LegalSection id="prohibited-use" number="6" title="Prohibited Activities and Misuse">
        <p>You agree not to use ARROSA to:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            Generate fabricated, bogus, circular-trading, or fraudulent tax invoices, falsify
            GSTINs, evade taxes, or conduct unlawful financial activity;
          </li>
          <li>
            Upload malware, scripts, corrupted files, or unlawful, defamatory, or infringing content
            through logo or receipt upload fields;
          </li>
          <li>
            Probe, scan, test vulnerabilities, bypass authentication, or attempt to access another
            user&apos;s workspace, customers, invoices, or files;
          </li>
          <li>
            Reverse-engineer, scrape, overload, or interfere with the Platform&apos;s servers, APIs,
            or availability; or
          </li>
          <li>
            Resell, sublicense, or represent ARROSA as a regulated banking, payment gateway, or
            statutory tax-filing portal.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="user-responsibilities" number="7" title="User Responsibilities">
        <p>
          You are solely responsible for the accuracy, completeness, legality, and integrity of all
          data entered into ARROSA. This includes verifying customer details, item descriptions,
          quantities, rates, discounts, tax applicability, invoice numbers, payment dates, expense
          amounts, and uploaded receipts. You are also responsible for maintaining independent backups
          (such as exported CSV and PDF files) required for your statutory books of account.
        </p>
      </LegalSection>

      <LegalSection id="invoicing" number="8" title="Invoice Generation and Accuracy">
        <p>
          ARROSA calculates line-item totals and taxes (CGST + SGST for intra-state supply, or IGST
          for inter-state supply, in either Tax Exclusive or Tax Inclusive mode) purely on the basis
          of the business state, place of supply, rates, and GST slabs (0%, 5%, 12%, 18%, 28%) you
          configure.
        </p>
        <p>
          ARROSA does <strong>not</strong> verify GSTIN validity against the Goods and Services Tax
          Network (GSTN), generate e-Invoices/IRNs on the Invoice Registration Portal (IRP), generate
          e-Way Bills, or submit GSTR returns. Before sending any invoice or PDF to a customer or
          relying on it for GST input tax credit or return filing, you must verify all statutory
          particulars (such as HSN/SAC codes, GSTINs, place of supply, and reverse-charge
          applicability) independently or with a qualified tax professional.
        </p>
      </LegalSection>

      <LegalSection id="customer-business-data" number="9" title="Customer and Business Information">
        <p>
          When you enter personal or business information relating to your customers (such as names,
          phone numbers, email addresses, billing addresses, states, and GSTINs), you represent and
          warrant that you have lawfully collected such data, provided any required privacy notice,
          and hold a valid legal basis to store and process it within ARROSA for invoicing and
          ledger management.
        </p>
        <p>
          As between you and ARROSA, you remain responsible for the accuracy of your customer
          records and for responding to inquiries or deletion requests from your own customers
          regarding invoices and transactions between you and them.
        </p>
      </LegalSection>

      <LegalSection id="payment-tracking" number="10" title="Payment Tracking Limitations">
        <p>
          ARROSA&apos;s payment tracking module is a <strong>manual record-keeping tool</strong>.
          When you record a payment (UPI, Cash, Bank Transfer, Cheque, or Other) and enter an
          optional transaction reference, ARROSA updates the invoice&apos;s recorded paid amount,
          balance due, and status (Unpaid, Partially Paid, or Paid).
        </p>
        <p>
          ARROSA does <strong>not</strong> process payments, initiate bank or UPI transfers, connect
          to your bank accounts, verify whether funds actually settled in your bank account, or act
          as a Payment Aggregator, Payment Gateway, escrow service, or banking institution. Even if
          you print your UPI ID or bank details on an invoice PDF, any actual money transfer occurs
          independently outside ARROSA.
        </p>
      </LegalSection>

      <LegalSection id="analytics-ai" number="11" title="Financial Information, Reports, and AI Insights">
        <p>
          Dashboard KPIs, charts, Profit &amp; Loss summaries, Revenue/Expense/Outstanding reports,
          and CSV/PDF exports reflect only the records saved in your workspace. Errors, omissions,
          unrecorded cash receipts, or duplicate entries in your underlying data will directly affect
          these outputs.
        </p>
        <p>
          Where the optional AI Financial Assistant is enabled by the Platform operator, responses are
          generated by third-party AI models using a summarized snapshot of your financial records.
          AI responses may contain inaccuracies or misinterpretations and are strictly informational;
          they do not constitute accounting, tax, audit, investment, or legal advice.
        </p>
      </LegalSection>

      <LegalSection id="ip-rights" number="12" title="Intellectual Property Rights">
        <p>
          All rights, title, and interest in and to the ARROSA Platform—including its software code,
          interface design, logos, trademarks, and documentation—are owned by or licensed to{' '}
          <Placeholder>[Insert Legal Entity Name]</Placeholder>. Nothing in these Terms transfers any
          ownership of ARROSA&apos;s intellectual property to you.
        </p>
        <p>
          You retain full ownership of your business logos, customer records, invoice content,
          expense descriptions, and uploaded receipts. You grant ARROSA a limited, worldwide,
          royalty-free licence solely to host, store, process, render, and transmit that content as
          necessary to operate the Platform for you.
        </p>
      </LegalSection>

      <LegalSection id="availability" number="13" title="Platform Availability and Maintenance">
        <p>
          We aim to keep ARROSA reliable and accessible, but we do not guarantee uninterrupted,
          error-free, or continuous availability. The Platform may be temporarily unavailable due to
          scheduled maintenance, software updates, server issues, or network outages outside our
          reasonable control. You should regularly export important invoices and reports for your
          own safekeeping.
        </p>
      </LegalSection>

      <LegalSection id="third-party" number="14" title="Third-Party Services and Integrations">
        <p>
          ARROSA currently operates without live banking, payment gateway, or government GSTN API
          integrations. Certain optional or supporting components rely on third-party providers,
          including:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>AI Model Providers (Optional):</strong> If configured by the operator, the AI
            Financial Assistant sends query prompts and summarized financial context to Google
            Gemini or OpenAI APIs.
          </li>
          <li>
            <strong>Web Typography &amp; Hosting:</strong> Static font delivery (Google Fonts for
            the Inter typeface) and hosting/database infrastructure configured by the operator.
          </li>
        </ul>
        <p>
          Third-party services are governed by their own terms and privacy policies, and ARROSA is
          not responsible for third-party outages, model changes, or external service failures.
        </p>
      </LegalSection>

      <LegalSection id="termination" number="15" title="Suspension and Termination of Accounts">
        <p>
          You may request termination and deletion of your account at any time in accordance with our{' '}
          <Link to="/data-deletion" className="text-[#4F9B79] font-medium hover:underline">
            Data Deletion &amp; Account Termination Policy
          </Link>
          .
        </p>
        <p>
          We reserve the right to suspend or terminate your access (with notice where reasonably
          practicable, or immediately in urgent cases) if you violate these Terms, engage in
          fraudulent or unlawful invoicing, compromise Platform security, or if required by a
          lawful order of a competent Indian court or authority.
        </p>
      </LegalSection>

      <LegalSection id="liability" number="16" title="Limitation of Liability">
        <p>
          To the maximum extent permitted under Indian law (including the Indian Contract Act, 1872
          and, where applicable, the Consumer Protection Act, 2019), ARROSA is provided on an
          &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis. We shall not be liable for any
          indirect, incidental, consequential, special, or exemplary damages, including loss of
          profits, business interruption, tax penalties, interest, or GST disallowances arising from
          user-entered errors or reliance on dashboard analytics or AI outputs.
        </p>
        <p>
          Subject to statutory rights that cannot lawfully be excluded under Indian law, our
          aggregate liability arising out of or relating to the Platform shall not exceed{' '}
          <Placeholder>
            [Insert Liability Cap, e.g., total subscription fees paid by you in the preceding 3 or 12 months, or INR ___ if on a free plan]
          </Placeholder>
          .
        </p>
      </LegalSection>

      <LegalSection id="indemnification" number="17" title="Indemnification">
        <p>
          You agree to indemnify, defend, and hold harmless{' '}
          <Placeholder>[Insert Legal Entity Name]</Placeholder> and its officers, employees, and
          contractors from and against any third-party claims, regulatory notices, damages, or
          reasonable legal expenses arising out of: (a) invoices, tax calculations, or financial
          records you create or issue; (b) customer personal data you upload without required notice
          or lawful basis; or (c) your breach of these Terms or applicable law.
        </p>
      </LegalSection>

      <LegalSection id="changes" number="18" title="Changes to These Terms">
        <p>
          We may revise these Terms from time to time to reflect feature updates, security
          improvements, or changes in Indian law (including phased implementation of the Digital
          Personal Data Protection framework). The updated date will be displayed at the top of this
          page. For material changes, we will take reasonable steps to notify registered users via
          the Platform or email before the changes take effect. Continued use after the effective
          date constitutes acceptance of the updated Terms.
        </p>
      </LegalSection>

      <LegalSection id="governing-law" number="19" title="Governing Law and Jurisdiction in India">
        <p>
          These Terms and any dispute or claim arising out of or in connection with them shall be
          governed by and construed in accordance with the laws of the <strong>Republic of India</strong>.
          Subject to any mandatory jurisdiction conferred upon Consumer Commissions under the{' '}
          <strong>Consumer Protection Act, 2019</strong> where applicable, the competent courts at{' '}
          <Placeholder>[Insert City &amp; State, e.g., Mumbai, Maharashtra]</Placeholder> shall have
          exclusive jurisdiction over all disputes arising from these Terms.
        </p>
      </LegalSection>

      <LegalSection id="contact" number="20" title="Contact Information">
        <LegalSubheading>Operator &amp; Legal Notice Details</LegalSubheading>
        <ul className="space-y-1.5 text-[#182230]">
          <li>
            <strong>Entity Name:</strong> <Placeholder>[Insert Legal Entity Name]</Placeholder>
          </li>
          <li>
            <strong>Corporate / Registration Number:</strong>{' '}
            <Placeholder>[Insert CIN / LLPIN / Udyam Registration Number, if applicable]</Placeholder>
          </li>
          <li>
            <strong>Registered Address:</strong>{' '}
            <Placeholder>[Insert Full Registered Office Address, India]</Placeholder>
          </li>
          <li>
            <strong>Support &amp; Legal Email:</strong>{' '}
            <a
              href="mailto:arrosa.co@gmail.com"
              className="text-[#4F9B79] font-medium hover:underline"
            >
              arrosa.co@gmail.com
            </a>
          </li>
          <li>
            <strong>Phone / Contact Form:</strong>{' '}
            <Placeholder>[Insert Support Phone Number]</Placeholder> or via our{' '}
            <Link to="/contact" className="text-[#4F9B79] font-medium hover:underline">
              Contact Page
            </Link>
          </li>
        </ul>
      </LegalSection>
    </LegalDocumentLayout>
  );
};
