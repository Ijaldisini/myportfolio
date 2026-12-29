'use client';

import { GlassAction } from '@/components/glass/PublicGlass';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Mail, MapPin, Send, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { siGithub, siInstagram } from 'simple-icons/icons';

const contactFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  email: z.string().email('Please enter a valid email address.'),
  message: z.string().min(10, 'Message must be at least 10 characters.'),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;

interface ContactSectionProps {
  contactInfo: {
    email: string;
    location: string;
    githubUrl: string;
    linkedinUrl: string;
    instagramUrl: string;
  };
}

export function ContactSection({ contactInfo }: ContactSectionProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ContactFormValues>({
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    defaultValues: {
      name: '',
      email: '',
      message: '',
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    try {
      clearErrors();

      const result = contactFormSchema.safeParse(values);

      if (!result.success) {
        for (const issue of result.error.issues) {
          const field = issue.path[0];
          if (
            field === 'name' ||
            field === 'email' ||
            field === 'message'
          ) {
            setError(field, {
              type: 'validation',
              message: issue.message,
            });
          }
        }
        return;
      }

      const data = result.data;
      setIsSubmitting(true);
      setSubmitStatus('idle');
      setErrorMessage('');

      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const apiResult = await response.json();

      if (!response.ok) {
        if (response.status === 429) {
          const retryAfter = response.headers.get('Retry-After');
          const msg = retryAfter
            ? `Too many requests. Please try again in ${retryAfter} seconds.` : 'Too many requests. Please try again later.';
          throw new Error(msg);
        }
        if (response.status === 503) {
          throw new Error('Service temporarily unavailable. Please try again later.');
        }
        throw new Error(apiResult.error || 'Failed to send message. Please try again.');
      }

      setSubmitStatus('success');
      reset();
    } catch (error: unknown) {
      console.error('Submission error:', error);
      setSubmitStatus('error');
      const errMessage = error instanceof Error ? error.message : 'Something went wrong. Please try again later.';
      setErrorMessage(errMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden scroll-mt-28">

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Heading */}
        <div className="text-center mb-16">
          <h2 data-reveal="up" className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC] font-sans mb-3">
            Contact Me
          </h2>
          <p className="text-[#B8C3D3] text-base sm:text-lg max-w-2xl mx-auto font-sans">
            Let&apos;s work together
          </p>
          <p className="mx-auto mt-2 max-w-3xl text-(--portfolio-muted)">
            I&apos;m open to new projects, collaborations, and opportunities. Feel free to reach out.
          </p>
        </div>

        <div className="portfolio-contact-layout">
          {/* Left Column: Contact Information */}
          <div data-reveal="left" className="lg:col-span-5 space-y-6">
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-2">
                {contactInfo.email && (
                  <a
                    href={`mailto:${contactInfo.email}`}
                    className="portfolio-contact-row group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-[rgba(220,206,255,0.1)] flex items-center justify-center text-[#DCCEFF] group-hover:scale-110 transition-transform">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block text-xs uppercase tracking-wider text-[#94A3B8] font-medium">Email Me</span>
                      <span className="text-sm font-semibold text-[#E2E8F0] group-hover:text-[#DCCEFF] transition-colors">
                        {contactInfo.email}
                      </span>
                    </div>
                  </a>
                )}

                {contactInfo.location && (
                  <div className="portfolio-contact-row">
                    <div className="w-12 h-12 rounded-xl bg-[rgba(220,206,255,0.1)] flex items-center justify-center text-[#DCCEFF]">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block text-xs uppercase tracking-wider text-[#94A3B8] font-medium">Location</span>
                      <span className="text-sm font-normal text-[#E2E8F0]">
                        {contactInfo.location}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Social Links */}
              {(contactInfo.githubUrl || contactInfo.linkedinUrl || contactInfo.instagramUrl) && (
                <div className="pt-4 border-t border-[rgba(203,213,225,0.1)]">
                  <span className="block text-xs uppercase tracking-wider text-[#94A3B8] font-medium mb-4">
                    Social Profiles
                  </span>
                  <div className="flex flex-col gap-2">
                    {contactInfo.githubUrl && (
                      <a
                        href={contactInfo.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="portfolio-contact-row"
                        aria-label="GitHub Profile"
                      >
                        <svg role="img" viewBox="0 0 24 24" className="w-5 h-5 fill-current" xmlns="http://www.w3.org/2000/svg">
                          <title>GitHub</title>
                          <path d={siGithub.path} />
                        </svg>
                        <span className="text-sm text-white">GitHub</span>
                      </a>
                    )}
                    {contactInfo.linkedinUrl && (
                      <a
                        href={contactInfo.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="portfolio-contact-row"
                        aria-label="LinkedIn Profile"
                      >
                        <svg role="img" viewBox="0 0 24 24" className="w-5 h-5 fill-current" xmlns="http://www.w3.org/2000/svg">
                          <title>LinkedIn</title>
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451c.979 0 1.778-.773 1.778-1.729V1.73C24 .774 23.205 0 22.225 0z" />
                        </svg>
                        <span className="text-sm text-white">LinkedIn</span>
                      </a>
                    )}
                    {contactInfo.instagramUrl && (
                      <a
                        href={contactInfo.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="portfolio-contact-row"
                        aria-label="Instagram Profile"
                      >
                        <svg role="img" viewBox="0 0 24 24" className="w-5 h-5 fill-current" xmlns="http://www.w3.org/2000/svg">
                          <title>Instagram</title>
                          <path d={siInstagram.path} />
                        </svg>
                        <span className="text-sm text-white">Instagram</span>
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div data-reveal="right" className="lg:col-span-7">
            <div className="min-w-0">
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
                <div className="grid grid-cols-1 gap-4">
                  {/* Name Input */}
                  <div className="space-y-2">
                    <label htmlFor="name" className="block text-sm font-medium text-[#E2E8F0]">
                      Your Name <span className="text-[#DCCEFF]">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      {...register('name')}
                      placeholder="John Doe"
                      className="w-full px-4 py-3 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(203,213,225,0.15)] text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#DCCEFF] focus:ring-1 focus:ring-[#DCCEFF] transition-all text-sm"
                    />
                    {errors.name && (
                      <p className="text-xs text-rose-400 mt-1">{errors.name.message}</p>
                    )}
                  </div>

                  {/* Email Input */}
                  <div className="space-y-2">
                    <label htmlFor="email" className="block text-sm font-medium text-[#E2E8F0]">
                      Your Email <span className="text-[#DCCEFF]">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      {...register('email')}
                      placeholder="john@example.com"
                      className="w-full px-4 py-3 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(203,213,225,0.15)] text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#DCCEFF] focus:ring-1 focus:ring-[#DCCEFF] transition-all text-sm"
                    />
                    {errors.email && (
                      <p className="text-xs text-rose-400 mt-1">{errors.email.message}</p>
                    )}
                  </div>
                </div>

                {/* Message Textarea */}
                <div className="space-y-2">
                  <label htmlFor="message" className="block text-sm font-medium text-[#E2E8F0]">
                    Message <span className="text-[#DCCEFF]">*</span>
                  </label>
                  <textarea
                    id="message"
                    rows={5}
                    {...register('message')}
                    placeholder="Hello, I would like to talk about..."
                    className="w-full px-4 py-3 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(203,213,225,0.15)] text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none focus:border-[#DCCEFF] focus:ring-1 focus:ring-[#DCCEFF] transition-all text-sm resize-none"
                  />
                  {errors.message && (
                    <p className="text-xs text-rose-400 mt-1">{errors.message.message}</p>
                  )}
                </div>

                {/* Status Messages */}
                {submitStatus === 'success' && (
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm">
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-400" />
                    <span>Your message has been sent successfully! Thank you for reaching out.</span>
                  </div>
                )}

                {submitStatus === 'error' && (
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Submit Button */}
                <GlassAction wide><button
                  type="submit"
                  disabled={isSubmitting}
                  className="portfolio-action portfolio-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Send Message</span>
                    </>
                  )}
                </button></GlassAction>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
