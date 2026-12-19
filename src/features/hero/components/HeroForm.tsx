'use client';

import { useState, useEffect } from 'react';
import { GlassCard } from '@/components/cards';
import { FormField } from '@/components/forms';
import { Button, Input, Textarea } from '@/components/ui';

interface HeroFormData {
  title: string;
  subtitle: string;
  description: string;
  githubUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  primaryCta: string;
  secondaryCta: string;
  heroImageUrl: string;
}

export function HeroForm() {
  const [formData, setFormData] = useState<HeroFormData>({
    title: '',
    subtitle: '',
    description: '',
    githubUrl: '',
    linkedinUrl: '',
    instagramUrl: '',
    primaryCta: '',
    secondaryCta: '',
    heroImageUrl: '',
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [hasData, setHasData] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    async function fetchHero() {
      try {
        const res = await fetch('/api/hero');
        if (!res.ok) {
          throw new Error(`Failed to fetch hero data (Status: ${res.status})`);
        }
        const data = await res.json();
        if (data) {
          setFormData({
            title: data.title || '',
            subtitle: data.subtitle || '',
            description: data.description || '',
            githubUrl: data.githubUrl || '',
            linkedinUrl: data.linkedinUrl || '',
            instagramUrl: data.instagramUrl || '',
            primaryCta: data.primaryCta || '',
            secondaryCta: data.secondaryCta || '',
            heroImageUrl: data.heroImageUrl || '',
          });
          setHasData(true);
        } else {
          setHasData(false);
          setErrorMsg('Hero data is not available (null response).');
        }
      } catch (err) {
        console.error('Failed to fetch hero data:', err);
        setHasData(false);
        setErrorMsg(err instanceof Error ? err.message : 'Network error or failed to load Hero data.');
      } finally {
        setLoading(false);
      }
    }
    fetchHero();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasData) return;

    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/hero', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (res.ok && result.success) {
        setMessage({ type: 'success', text: 'Hero section updated successfully!' });
        if (result.data) {
          setFormData({
            title: result.data.title || '',
            subtitle: result.data.subtitle || '',
            description: result.data.description || '',
            githubUrl: result.data.githubUrl || '',
            linkedinUrl: result.data.linkedinUrl || '',
            instagramUrl: result.data.instagramUrl || '',
            primaryCta: result.data.primaryCta || '',
            secondaryCta: result.data.secondaryCta || '',
            heroImageUrl: result.data.heroImageUrl || '',
          });
          setHasData(true);
        }
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to update Hero section.' });
      }
    } catch (err) {
      console.error('Error submitting hero form:', err);
      setMessage({ type: 'error', text: 'Network error or unexpected error occurred during update.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <GlassCard title="Hero Section">
        <p className="text-muted-foreground py-8 text-center">Loading Hero data...</p>
      </GlassCard>
    );
  }

  if (!hasData) {
    return (
      <GlassCard title="Hero Section">
        <div className="space-y-4 py-6 text-center">
          <p className="text-rose-400 font-medium">{errorMsg || 'Hero data is not available.'}</p>
          <p className="text-sm text-muted-foreground">
            Please ensure that the Hero record has been seeded or initialized in the database before attempting to edit.
          </p>
        </div>
      </GlassCard>
    );
  }

  return (
    <GlassCard title="Hero Section">
      <form onSubmit={handleSubmit} className="space-y-6">
        {message && (
          <div
            className={`p-4 rounded-xl text-sm font-medium ${
              message.type === 'success'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField label="Title">
            <Input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </FormField>

          <FormField label="Subtitle">
            <Input
              type="text"
              name="subtitle"
              value={formData.subtitle}
              onChange={handleChange}
            />
          </FormField>
        </div>

        <FormField label="Description">
          <Textarea
            rows={4}
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
          />
        </FormField>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField label="GitHub URL">
            <Input
              type="url"
              name="githubUrl"
              value={formData.githubUrl}
              onChange={handleChange}
              required
            />
          </FormField>

          <FormField label="LinkedIn URL">
            <Input
              type="url"
              name="linkedinUrl"
              value={formData.linkedinUrl}
              onChange={handleChange}
              required
            />
          </FormField>

          <FormField label="Instagram URL">
            <Input
              type="url"
              name="instagramUrl"
              value={formData.instagramUrl}
              onChange={handleChange}
              required
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField label="Primary CTA Text">
            <Input
              type="text"
              name="primaryCta"
              value={formData.primaryCta}
              onChange={handleChange}
              required
            />
          </FormField>

          <FormField label="Secondary CTA Text">
            <Input
              type="text"
              name="secondaryCta"
              value={formData.secondaryCta}
              onChange={handleChange}
              required
            />
          </FormField>

          <FormField label="Hero Image URL">
            <Input
              type="url"
              name="heroImageUrl"
              value={formData.heroImageUrl}
              onChange={handleChange}
              required
            />
          </FormField>
        </div>

        <Button type="submit" disabled={loading || saving || !hasData}>
          {saving ? 'Saving...' : 'Save Hero'}
        </Button>
      </form>
    </GlassCard>
  );
}
