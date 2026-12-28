'use client';

import Image from 'next/image';
import { MarkdownEditor, MarkdownList } from '@/components/admin/MarkdownEditor';
import type { Profile } from '@/data/types';
import { useEffect, useState } from 'react';
import {
  User,
  Mail,
  MapPin,
  Briefcase,
  Upload,
  Loader2,
  Save,
  CheckCircle,
  Link as LinkIcon,
  Award,
} from 'lucide-react';

export default function AdminProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [form, setForm] = useState<Profile>({
    name: '',
    title: '',
    headline: '',
    motto: '',
    tagline: '',
    bio: '',
    summary: '',
    location: '',
    availability: '',
    currentFocus: '',
    email: '',
    phone: '',
    resumeUrl: '',
    image: '',
    github: '',
    linkedin: '',
    techBadges: [],
    quickFacts: [],
    stats: {
      problemsSolved: 0,
      githubRepos: 0,
      githubStars: 0,
      projects: 0,
    },
    about: {
      whoIAm: '',
      whatIDo: '',
      interests: [],
    },
  });

  useEffect(() => {
    fetch('/api/admin/profile')
      .then((res) => res.json())
      .then((data) => {
        if (data.profile) {
          setForm({
            ...data.profile,
            techBadges: data.profile.techBadges ?? [],
            quickFacts: data.profile.quickFacts ?? [],
            stats: data.profile.stats || {
              problemsSolved: 0,
              githubRepos: 0,
              githubStars: 0,
              projects: 0,
            },
            about: { whoIAm: '', whatIDo: '', interests: [], ...data.profile.about },
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const data = new FormData();
    data.append('file', file);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: data,
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Upload failed');
      setForm((prev) => ({ ...prev, image: result.url }));
    } catch (err: any) {
      alert(err.message || 'ImageKit upload failed.');
    } finally {
      setUploading(false);
    }
  };

  function setInterests(interests: Profile['about']['interests']) {
    setForm({ ...form, about: { ...form.about, interests } });
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    try {
      const payload = { ...form, techBadges: form.techBadges.map(text => text.trim()).filter(Boolean) };

      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to save profile');

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-16 flex justify-center items-center gap-2 text-muted text-xs">
        <Loader2 className="h-5 w-5 animate-spin text-accent" />
        Loading profile details...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Profile &amp; Personal Info CMS
          </h2>
          <p className="text-sm text-muted">
            Edit all publicly displayed biographical details, metrics, and links.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-accent-foreground text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer shadow-xs"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : savedSuccess ? (
            <CheckCircle className="h-4 w-4 text-emerald-400" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>{saving ? 'Saving...' : savedSuccess ? 'Saved Live!' : 'Save Changes'}</span>
        </button>
      </div>

      {/* Core Personal Details */}
      <div className="rounded-xl border border-border bg-surface p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
          <User className="h-4 w-4 text-accent" /> Core Identity
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <MarkdownEditor label="Full name" required inline value={form.name} onChange={name => setForm({ ...form, name })} />
          <MarkdownEditor label="Professional title" inline value={form.title} onChange={title => setForm({ ...form, title })} />
          <MarkdownEditor label="Location" inline value={form.location} onChange={location => setForm({ ...form, location })} />
          <MarkdownEditor label="Availability" inline value={form.availability} onChange={availability => setForm({ ...form, availability })} />
        </div>
        <MarkdownEditor label="Hero headline" inline value={form.headline} onChange={headline => setForm({ ...form, headline })} />
        <MarkdownEditor label="Homepage introduction" value={form.bio} onChange={bio => setForm({ ...form, bio })} />
        <MarkdownEditor label="Motto / tagline" value={form.motto} onChange={motto => setForm({ ...form, motto, tagline: motto })} />

        {/* Profile Avatar / Photo */}
        <div className="pt-2 border-t border-border">
          <label className="block text-xs font-medium text-foreground mb-1">
            Avatar / Profile Photo
          </label>
          <div className="flex flex-wrap items-center gap-4">
            {form.image && (
              <Image width={56} height={56} unoptimized
                src={form.image}
                alt="Profile Avatar"
                className="h-14 w-14 shrink-0 rounded-full object-cover border border-border"
                style={{ objectFit: 'cover' }}
              />
            )}
            <input
              type="text"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="Image URL or upload below"
              className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-accent focus:outline-none"
            />
            <label className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-surface-raised hover:bg-border/60 text-xs font-medium cursor-pointer transition-colors">
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? 'Uploading...' : 'Upload'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Numerical Stats & Badges */}
      <div className="rounded-xl border border-border bg-surface p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
          <Award className="h-4 w-4 text-accent" /> Live Stats &amp; Badges
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-muted mb-1">
              Problems Solved
            </label>
            <input
              type="number"
              value={form.stats.problemsSolved}
              onChange={(e) =>
                setForm({
                  ...form,
                  stats: { ...form.stats, problemsSolved: Number(e.target.value) },
                })
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-accent focus:outline-none font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-muted mb-1">
              GitHub Repos
            </label>
            <input
              type="number"
              value={form.stats.githubRepos}
              onChange={(e) =>
                setForm({
                  ...form,
                  stats: { ...form.stats, githubRepos: Number(e.target.value) },
                })
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-accent focus:outline-none font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-muted mb-1">
              GitHub Stars
            </label>
            <input
              type="number"
              value={form.stats.githubStars}
              onChange={(e) =>
                setForm({
                  ...form,
                  stats: { ...form.stats, githubStars: Number(e.target.value) },
                })
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-accent focus:outline-none font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-muted mb-1">
              Total Projects
            </label>
            <input
              type="number"
              value={form.stats.projects}
              onChange={(e) =>
                setForm({
                  ...form,
                  stats: { ...form.stats, projects: Number(e.target.value) },
                })
              }
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-accent focus:outline-none font-semibold"
            />
          </div>
        </div>

        <MarkdownList label="tech badge" inline value={form.techBadges} onChange={techBadges => setForm({ ...form, techBadges })} />
      </div>

      {/* Contact & Social Links */}
      <div className="rounded-xl border border-border bg-surface p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
          <LinkIcon className="h-4 w-4 text-accent" /> Contact &amp; Social Links
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground mb-1">Resume File / URL</label>
            <input
              type="text"
              value={form.resumeUrl}
              onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground mb-1">GitHub URL</label>
            <input
              type="url"
              value={form.github}
              onChange={(e) => setForm({ ...form, github: e.target.value })}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground mb-1">LinkedIn URL</label>
            <input
              type="url"
              value={form.linkedin}
              onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-accent focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* About Descriptions */}
      <div className="rounded-xl border border-border bg-surface p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
          <Briefcase className="h-4 w-4 text-accent" /> About Section Copy
        </h3>

        <MarkdownEditor label="Who I am" value={form.about.whoIAm}
          onChange={whoIAm => setForm({ ...form, about: { ...form.about, whoIAm } })} />
        <MarkdownEditor label="What I do" value={form.about.whatIDo}
          onChange={whatIDo => setForm({ ...form, about: { ...form.about, whatIDo } })} />
        <MarkdownEditor label="Summary" value={form.summary} onChange={summary => setForm({ ...form, summary })} />
        <MarkdownEditor label="Current focus" value={form.currentFocus} onChange={currentFocus => setForm({ ...form, currentFocus })} />
        <h4 className="font-medium">Quick facts</h4>
        {form.quickFacts.map((fact, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-border p-3">
            <MarkdownEditor inline label="Fact label" value={fact.label} required
              onChange={label => setForm({ ...form, quickFacts: form.quickFacts.map((item, i) => i === index ? { ...item, label } : item) })} />
            <MarkdownEditor label="Fact value" rows={2} value={fact.value} required
              onChange={value => setForm({ ...form, quickFacts: form.quickFacts.map((item, i) => i === index ? { ...item, value } : item) })} />
            <button className="control justify-self-end" type="button" onClick={() => setForm({ ...form, quickFacts: form.quickFacts.filter((_, i) => i !== index) })}>Remove fact</button>
          </div>
        ))}
        <button className="control" type="button" onClick={() => setForm({ ...form, quickFacts: [...form.quickFacts, { label: '', value: '' }] })}>Add fact</button>
        <h4 className="font-medium">Interests</h4>
        {form.about.interests.map((interest, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-border p-3">
            <MarkdownEditor inline label="Interest" required value={interest.name}
              onChange={name => setInterests(form.about.interests.map((item, i) => i === index ? { ...item, name } : item))} />
            <MarkdownEditor label="Description" rows={2} value={interest.description}
              onChange={description => setInterests(form.about.interests.map((item, i) => i === index ? { ...item, description } : item))} />
            <button className="control justify-self-end" type="button" onClick={() => setInterests(form.about.interests.filter((_, i) => i !== index))}>Remove interest</button>
          </div>
        ))}
        <button className="control" type="button" onClick={() => setInterests([...form.about.interests, { name: '', description: '' }])}>Add interest</button>
      </div>
      <button className="control primary" type="submit" disabled={saving || uploading}>{saving ? 'Saving...' : 'Save changes'}</button>
    </form>
  );
}

