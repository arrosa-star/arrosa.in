import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import { PublicLayout } from '../../components/PublicLayout';
import { apiFetch } from '../../lib/api';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [inquiryId, setInquiryId] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ ok: boolean; id: string; storedInSupabase: boolean; message: string }>(
        '/api/inquiries',
        {
          method: 'POST',
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            subject: subject.trim(),
            message: message.trim(),
            source_page: '/contact',
          }),
        }
      );
      setInquiryId(res.id);
      setSubmitted(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <section className="bg-white border-b border-[#E5EAF0] py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#4F9B79]">
            Contact Us
          </span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-[#142B50]">
            We are here to help your business run smoothly
          </h1>
          <p className="mt-3 text-[#758092] text-base">
            Have questions about GST invoicing, onboarding, or enterprise support? Reach out to our
            team.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-2xl border border-[#E5EAF0] p-6 space-y-5">
              <h2 className="text-lg font-semibold text-[#142B50]">ARROSA Support</h2>
              <div className="flex items-start gap-3 text-sm text-[#758092]">
                <Mail className="w-5 h-5 text-[#4F9B79] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#182230]">Email</p>
                  <a
                    href="mailto:arrosa.co@gmail.com"
                    className="text-[#142B50] hover:text-[#4F9B79] hover:underline"
                  >
                    arrosa.co@gmail.com
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm text-[#758092]">
                <Phone className="w-5 h-5 text-[#4F9B79] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#182230]">Business Hours</p>
                  <p>Mon – Sat, 9:30 AM – 6:30 PM IST</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm text-[#758092]">
                <MapPin className="w-5 h-5 text-[#4F9B79] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#182230]">Headquarters</p>
                  <p>Mumbai, Maharashtra, India</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 bg-white rounded-2xl border border-[#E5EAF0] p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-[#4F9B79] mx-auto" />
                <h3 className="text-xl font-semibold text-[#142B50]">Message received</h3>
                <p className="text-sm text-[#758092] max-w-md mx-auto">
                  Thank you, {name}. Our support team has received your inquiry and will respond to{' '}
                  <span className="font-medium text-[#182230]">{email}</span> shortly.
                </p>
                {inquiryId && (
                  <p className="text-xs text-[#758092]">
                    Reference ID: <span className="font-mono text-[#142B50]">{inquiryId}</span>
                  </p>
                )}
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setInquiryId('');
                    setError('');
                    setName('');
                    setEmail('');
                    setSubject('');
                    setMessage('');
                  }}
                  className="mt-4 px-4 py-2 rounded-lg border border-[#E5EAF0] text-sm font-medium text-[#142B50] hover:bg-[#F7F9FC]"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="text-lg font-semibold text-[#142B50]">Send us a message</h2>
                {error && (
                  <div className="rounded-xl bg-[#E16F62]/10 border border-[#E16F62]/30 px-4 py-3 text-sm text-[#E16F62]">
                    {error}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#182230] mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Rohan Kulkarni"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#182230] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rohan@business.in"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#182230] mb-1.5">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Question about GST invoicing"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#182230] mb-1.5">Message</label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can we assist you?"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF0] text-sm focus:outline-none focus:border-[#142B50]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#142B50] hover:bg-[#101D35] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" /> {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};
