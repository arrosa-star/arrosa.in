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
  { id: 'introduction', label: '1. Introduction & Regulatory Status' },
  { id: 'info-overview', label: '2. Information We Collect' },
  { id: 'personal-info', label: '3. Personal Information' },
  { id: 'business-info', label: '4. Business Information' },
  { id: 'customer-info', label: '5. Customer Data Entered by Users' },
  { id: 'financial-info', label: '6. Financial & Transaction Records' },
  { id: 'technical-info', label: '7. Device, Browser & Technical Info' },
  { id: 'how-collected', label: '8. How We Collect Information' },
  { id: 'why-collected', label: '9. Why We Collect Information' },
  { id: 'how-used', label: '10. How We Use Information' },
  { id: 'storage-retention', label: '11. Data Storage & Retention' },
  { id: 'security', label: '12. Data Security Measures' },
  { id: 'sharing', label: '13. Data Sharing with Third Parties' },
  { id: 'processors', label: '14. Third-Party Service Providers' },
  { id: 'cookies', label: '15. Cookies & Tracking Technologies' },
  { id: 'rights', label: '16. User Privacy Rights' },
  { id: 'correction-deletion', label: '17. Correction & Deletion Requests' },
  { id: 'account-deletion', label: '18. Account Deletion' },
  { id: 'breach', label: '19. Data Breach Handling' },
  { id: 'children', label: '20. Children’s Privacy' },
  { id: 'updates', label: '21. Policy Updates' },
  { id: 'contact', label: '22. Contact & Grievance Officer' },
];

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <LegalDocumentLayout
      title="Privacy Policy"
      metaTitle="Privacy Policy — ARROSA"
      metaDescription="Learn how ARROSA collects, stores, isolates, secures, and processes personal, business, customer, and financial information under applicable Indian data protection laws."
      eyebrow="Privacy & Data Protection"
      summary="How ARROSA handles your account profile, business details, customer records, invoices, expenses, uploaded receipts, and optional AI queries—aligned with India's phased data protection framework."
      lastUpdated="17 December 2026"
      effectiveNote="Effective Date: [Insert Effective Date]"
      toc={TOC}
    >
      <LegalCallout variant="info" title="Indian Data Protection Framework (Status as of December 2026)">
        <p>
          India is currently in a phased transition under the{' '}
          <strong>Digital Personal Data Protection Act, 2023 (DPDP Act)</strong> and the{' '}
          <strong>Digital Personal Data Protection Rules, 2025</strong> (notified via G.S.R. 846(E)
          on 13 November 2025). Provisions establishing the Data Protection Board of India and the
          Consent Manager framework (Rule 4) have commenced, while core Data Fiduciary notice,
          consent, breach reporting, and Data Principal rights rules (Rules 3, 5–16, 22–23) and the
          repeal of Section 43A of the IT Act, 2000 are scheduled to take effect on{' '}
          <strong>13 May 2027</strong>. Accordingly, ARROSA currently adheres to applicable
          provisions of the <strong>Information Technology Act, 2000</strong> and{' '}
          <strong>IT (SPDI) Rules, 2011</strong> while aligning its workflows with the upcoming
          DPDP requirements.
        </p>
      </LegalCallout>

      <LegalSection id="introduction" number="1" title="Introduction">
        <p>
          This Privacy Policy explains how <Placeholder>[Insert Legal Entity Name]</Placeholder>{' '}
          (&ldquo;ARROSA&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;)
          collects, uses, stores, protects, and shares information when you visit our website or use
          the ARROSA business management platform.
        </p>
        <p>
          ARROSA is designed for Indian small businesses, shop owners, freelancers, wholesalers,
          agencies, and service providers. We treat your financial and business data as confidential
          workspace records and strictly isolate each registered account&apos;s data from other users.
        </p>
      </LegalSection>

      <LegalSection id="info-overview" number="2" title="Information We Collect">
        <p>
          Depending on how you interact with ARROSA, we collect only the categories of information
          needed to operate your account and workspace features: personal account information,
          business profile information, customer records entered by you, invoice/payment/expense
          records, uploaded files (logos and receipts), and limited technical session logs.
        </p>
      </LegalSection>

      <LegalSection id="personal-info" number="3" title="Personal Information">
        <p>When you create and manage an ARROSA user account, we collect:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Full name and email address;</li>
          <li>
            Password (never stored in plain text; hashed on the server using{' '}
            <code className="text-xs bg-[#F7F9FC] px-1.5 py-0.5 rounded border border-[#E5EAF0]">scrypt</code>{' '}
            with a unique cryptographic salt);
          </li>
          <li>
            Workspace preferences: default currency, country, invoice prefix, default GST rate,
            tax-inclusive preference, and notification toggle settings; and
          </li>
          <li>
            Inquiries submitted voluntarily via our Contact page (name, email, subject, and message).
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="business-info" number="4" title="Business Information">
        <p>In your Business Profile and Onboarding setup, you may provide:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Business name, owner name, business email, phone number, street address, city, state, PIN code, and country;</li>
          <li>Optional GSTIN and uploaded business logo image;</li>
          <li>
            Optional payment receiving details printed on your invoices: bank name, account holder
            name, bank account number, IFSC code, and UPI ID; and
          </li>
          <li>Default invoice terms and conditions.</li>
        </ul>
      </LegalSection>

      <LegalSection id="customer-info" number="5" title="Customer Information Entered by Users">
        <p>
          To enable invoicing and customer ledger management, ARROSA allows you to create and store
          records about <strong>your business&apos;s customers</strong>, including customer name,
          phone number, optional email address, billing address, state, optional GSTIN, and
          associated invoice and payment history.
        </p>
        <LegalCallout variant="warning" title="Important: Responsibilities for Customer Data You Upload">
          <p>
            <strong>How ARROSA handles customer data:</strong> Customer records you enter are tied
            strictly to your authenticated <code className="text-xs">user_id</code>, are never
            accessible to other ARROSA users, and are never sold, marketed to, or used by ARROSA to
            contact your customers directly.
          </p>
          <p>
            <strong>Your responsibilities as the business user:</strong> You determine why and what
            customer data is entered into ARROSA. You are responsible for ensuring that you have a
            lawful basis to collect and store your customers&apos; personal and business details,
            that you provide any required privacy notice to your customers, that entered details are
            accurate, and that you handle any correction or deletion requests your customers make to
            you.
          </p>
        </LegalCallout>
      </LegalSection>

      <LegalSection id="financial-info" number="6" title="Financial and Transaction-Related Information">
        <p>We process the operational financial records you create inside ARROSA, including:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Invoices &amp; Line Items:</strong> invoice numbers, dates, due dates, place of
            supply, item descriptions, rates, discounts, CGST/SGST/IGST computations, notes, and
            status (Draft/Sent);
          </li>
          <li>
            <strong>Manually Recorded Payments:</strong> recorded amounts, dates, payment modes
            (UPI, Cash, Bank Transfer, Cheque, Other), optional transaction references, and notes;
          </li>
          <li>
            <strong>Expenses &amp; Receipts:</strong> expense titles, categories, amounts, dates,
            payment methods, descriptions, and optional uploaded receipt files (PNG, JPG, WEBP, SVG,
            or PDF up to 5 MB); and
          </li>
          <li>
            <strong>In-App Notifications:</strong> workspace alerts and read status.
          </li>
        </ul>
        <p>
          ARROSA does <strong>not</strong> collect credit/debit card numbers, CVVs, net-banking
          passwords, or UPI PINs, and does not connect to live bank accounts.
        </p>
      </LegalSection>

      <LegalSection id="technical-info" number="7" title="Device, Browser and Technical Information">
        <p>
          When you access ARROSA, our web server and hosting layer may process standard HTTP request
          metadata (such as IP address, browser user-agent, requested URLs, and timestamps) for
          routing, error diagnostics, and security. Our backend sets one strictly necessary HTTP-only
          session cookie (<code className="text-xs bg-[#F7F9FC] px-1.5 py-0.5 rounded border border-[#E5EAF0]">arrosa_session</code>)
          to keep you authenticated. ARROSA does not deploy advertising trackers or cross-site
          profiling scripts.
        </p>
      </LegalSection>

      <LegalSection id="how-collected" number="8" title="How We Collect Information">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Directly from you:</strong> when you register, configure your Business Profile,
            upload logos/receipts, create invoices, record payments/expenses, or contact us.
          </li>
          <li>
            <strong>Entered by you about third parties:</strong> when you add your customers and
            their billing details.
          </li>
          <li>
            <strong>Automatically during use:</strong> when the server issues an authentication
            session cookie and processes API requests.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="why-collected" number="9" title="Why We Collect Information">
        <p>We collect and process information strictly for specific, legitimate operational purposes:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>To register your account, verify login credentials, and isolate your workspace;</li>
          <li>To compute GST/invoice totals and generate A4 PDF invoices and CSV/PDF reports;</li>
          <li>To maintain your customer ledger, payment status history, and expense tracking;</li>
          <li>To display dashboard KPIs and analytics derived from your saved records;</li>
          <li>To answer your queries in the AI Financial Assistant (when enabled by the operator);</li>
          <li>To support password resets, troubleshooting, abuse prevention, and legal compliance.</li>
        </ul>
      </LegalSection>

      <LegalSection id="how-used" number="10" title="How We Use Information">
        <p>
          We use your data exclusively to deliver and secure the ARROSA features you initiate. We do{' '}
          <strong>not</strong> sell your personal, business, or customer data, do <strong>not</strong>{' '}
          display third-party advertisements, and do <strong>not</strong> train public AI models on
          your private business records.
        </p>
      </LegalSection>

      <LegalSection id="storage-retention" number="11" title="Data Storage and Retention">
        <p>
          In the current platform architecture, structured application records are stored in the
          backend SQLite database and uploaded logos/receipts are stored in protected server upload
          storage (or managed cloud PostgreSQL/object storage where configured for production by{' '}
          <Placeholder>[Insert Hosting / Cloud Provider &amp; Server Region, e.g., India]</Placeholder>
          ).
        </p>
        <p>
          We retain your workspace data for as long as your account remains active. Temporary
          password-reset tokens expire automatically after 30 minutes. Upon account deletion or
          termination, active data is deleted or de-identified within the timelines described in our{' '}
          <Link to="/data-deletion" className="text-[#4F9B79] font-medium hover:underline">
            Data Deletion Policy
          </Link>
          , subject to statutory tax, accounting, fraud-prevention, and backup retention rules.
        </p>
      </LegalSection>

      <LegalSection id="security" number="12" title="Data Security Measures">
        <p>ARROSA implements technical and operational safeguards appropriate to the current platform:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Password hashing using <code className="text-xs">scrypt</code> with per-user random salts;</li>
          <li>
            HMAC-SHA256 signed session tokens transmitted in <code className="text-xs">HttpOnly</code>,{' '}
            <code className="text-xs">SameSite=Lax</code> cookies (with <code className="text-xs">Secure</code> flag enabled in production HTTPS environments);
          </li>
          <li>Server-side authentication checks and per-user <code className="text-xs">user_id</code> scoping across customer, invoice, payment, expense, dashboard, and report endpoints;</li>
          <li>File type and size validation (5 MB maximum; restricted extensions) on uploads; and</li>
          <li>Server-side storage of third-party AI API keys so keys are never exposed in browser code.</li>
        </ul>
        <p className="text-[#758092]">
          Note: No internet-based system is 100% immune to risk. ARROSA does not claim external
          certifications (such as ISO/IEC 27001 or SOC 2) unless and until formally obtained and
          explicitly listed here:{' '}
          <Placeholder>[Insert Any Formal Security Certifications, or write "None currently claimed"]</Placeholder>.
        </p>
      </LegalSection>

      <LegalSection id="sharing" number="13" title="Data Sharing with Third Parties">
        <p>We share information only in these limited circumstances:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>At your direction:</strong> when you export an invoice PDF or report CSV/PDF and
            send it to your customer, accountant, or third party;
          </li>
          <li>
            <strong>With configured infrastructure and AI sub-processors:</strong> solely as needed to
            operate the Service (see Section 14);
          </li>
          <li>
            <strong>For legal compliance:</strong> when required by valid Indian law, court order, or
            authorised government/tax agency request; or
          </li>
          <li>
            <strong>Business transfers:</strong> in connection with a merger, acquisition, or asset
            transfer, subject to notice and continued privacy protections.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="processors" number="14" title="Third-Party Service Providers">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>AI Financial Assistant Providers (Optional):</strong> If the operator configures a{' '}
            <code className="text-xs">GEMINI_API_KEY</code> (Google Gemini) or{' '}
            <code className="text-xs">OPENAI_API_KEY</code> (OpenAI) on the backend server and you
            submit a question on the AI Assistant page, ARROSA sends your question, recent chat
            turns, and a summarized financial snapshot (business name, currency, aggregated totals,
            expense category totals, monthly revenue/expense breakdown, and up to 25 unpaid or
            partially paid invoice references with customer name, total, paid/due amounts, and due
            date) to that configured AI provider to generate your answer. If no API key is
            configured, no data is sent to any AI provider.
          </li>
          <li>
            <strong>Google Fonts:</strong> The web interface loads the &ldquo;Inter&rdquo; font from{' '}
            <code className="text-xs">fonts.googleapis.com</code> / <code className="text-xs">fonts.gstatic.com</code>.
          </li>
          <li>
            <strong>Hosting, Database &amp; Email Providers:</strong>{' '}
            Supabase (PostgreSQL database, ap-south-1),{' '}
            <Placeholder>[Insert Cloud Hosting &amp; Transactional Email Provider Names]</Placeholder>.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="cookies" number="15" title="Cookies and Tracking Technologies">
        <p>
          ARROSA currently uses only one strictly necessary authentication cookie (
          <code className="text-xs bg-[#F7F9FC] px-1.5 py-0.5 rounded border border-[#E5EAF0]">arrosa_session</code>)
          and does not use analytics, behavioural advertising, or third-party marketing cookies. For
          full details and browser management instructions, please review our{' '}
          <Link to="/cookies" className="text-[#4F9B79] font-medium hover:underline">
            Cookie Policy
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection id="rights" number="16" title="User Privacy Rights">
        <p>Subject to applicable Indian law, you have the right to:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Access and Portability:</strong> view your account, business, customer, invoice,
            payment, and expense data inside ARROSA and export reports in CSV or PDF format;
          </li>
          <li>
            <strong>Correction and Updating:</strong> update your profile, settings, customer records,
            invoices, and expenses directly inside the Platform or request assistance;
          </li>
          <li>
            <strong>Withdrawal of Consent &amp; Erasure:</strong> withdraw consent where processing
            relies on consent and request deletion of your personal data and account (noting that
            where account processing is necessary to operate the Platform, withdrawal may require
            account closure); and
          </li>
          <li>
            <strong>Grievance Redressal:</strong> raise complaints with our Grievance Officer and,
            once the relevant DPDP Act enforcement provisions take full effect on 13 May 2027,
            escalate unresolved grievances to the Data Protection Board of India (DPBI).
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="correction-deletion" number="17" title="Data Correction and Deletion Requests">
        <p>
          You can directly edit your profile, business information, customers, invoices, and
          expenses in your ARROSA workspace. For corrections you cannot perform yourself, or to
          request deletion of personal data, please write to{' '}
          <a
            href="mailto:arrosa.co@gmail.com"
            className="text-[#4F9B79] font-medium hover:underline"
          >
            arrosa.co@gmail.com
          </a>{' '}
          from your registered email
          address with sufficient details to identify the record.
        </p>
      </LegalSection>

      <LegalSection id="account-deletion" number="18" title="Account Deletion">
        <p>
          You may request deletion of your ARROSA account at any time. Because ARROSA handles
          business and GST invoice records, please export all invoices, customer lists, and reports
          before requesting deletion. Please read our{' '}
          <Link to="/data-deletion" className="text-[#4F9B79] font-medium hover:underline">
            Data Deletion &amp; Account Termination Policy
          </Link>{' '}
          for full details on process, timelines, and legal retention exceptions.
        </p>
      </LegalSection>

      <LegalSection id="breach" number="19" title="Data Breach Handling">
        <p>
          If we become aware of a security incident or personal data breach affecting your
          workspace, we will take immediate steps to contain and investigate the incident, assess
          affected records, notify impacted users promptly with protective guidance, and report the
          incident to relevant authorities (such as CERT-In under applicable cybersecurity
          directions and, from 13 May 2027, the Data Protection Board of India under the DPDP Rules,
          2025) where legally required.
        </p>
      </LegalSection>

      <LegalSection id="children" number="20" title="Children's Privacy">
        <p>
          ARROSA is a business management service intended solely for adults aged 18 years and older.
          We do not knowingly collect personal data from children under 18. If you believe a child
          has registered an account or submitted personal data, please contact us so we can
          investigate and delete the account promptly.
        </p>
      </LegalSection>

      <LegalSection id="updates" number="21" title="Policy Updates">
        <p>
          We may update this Privacy Policy periodically to reflect changes in our data practices,
          infrastructure, or Indian regulatory requirements (including the May 2027 commencement of
          substantive DPDP Rules). Any changes will be posted on this page with an updated revision
          date, and material changes will be notified via the Platform or email where appropriate.
        </p>
      </LegalSection>

      <LegalSection id="contact" number="22" title="Contact Information & Grievance Officer">
        <LegalSubheading>Privacy &amp; Grievance Redressal Contact</LegalSubheading>
        <p>
          In accordance with Rule 5(9) of the IT (Reasonable Security Practices and Procedures and
          Sensitive Personal Data or Information) Rules, 2011 and India&apos;s data protection
          framework, you may direct privacy questions, correction/deletion requests, or grievances
          to:
        </p>
        <ul className="space-y-1.5">
          <li>
            <strong>Data Fiduciary / Operator:</strong>{' '}
            <Placeholder>[Insert Legal Entity Name]</Placeholder>
          </li>
          <li>
            <strong>Grievance Officer / Contact Person:</strong>{' '}
            <Placeholder>[Insert Grievance Officer Name &amp; Designation]</Placeholder>
          </li>
          <li>
            <strong>Privacy / Support Email:</strong>{' '}
            <a
              href="mailto:arrosa.co@gmail.com"
              className="text-[#4F9B79] font-medium hover:underline"
            >
              arrosa.co@gmail.com
            </a>
          </li>
          <li>
            <strong>Registered Address:</strong>{' '}
            <Placeholder>[Insert Full Registered Office Address, India]</Placeholder>
          </li>
          <li>
            <strong>Grievance Response Timeline:</strong>{' '}
            <Placeholder>[Insert SLA, e.g., Acknowledgement within X hours/days; resolution within 30 days or statutory timeline]</Placeholder>
          </li>
        </ul>
      </LegalSection>
    </LegalDocumentLayout>
  );
};
