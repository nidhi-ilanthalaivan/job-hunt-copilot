"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewApplicationPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const payload = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Failed to create application");
      }

      const { application } = await res.json();
      router.push(`/applications/${application.id}`);
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Add application</h1>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-neutral-200 bg-white p-6">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Company" name="company" required />
          <Field label="Role" name="role" required />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Location" name="location" />
          <Field label="Source" name="source" placeholder="LinkedIn, referral, etc." />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Job URL" name="jobUrl" type="url" />
          <Field label="Applied date" name="appliedDate" type="date" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Job description</label>
          <textarea
            name="jobDescription"
            rows={5}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            placeholder="Paste the job description here — used for AI match scoring"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Status</label>
          <select name="status" className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm">
            <option value="SAVED">Saved</option>
            <option value="APPLIED">Applied</option>
            <option value="OA">Online Assessment</option>
            <option value="PHONE_SCREEN">Phone Screen</option>
            <option value="INTERVIEW">Interview</option>
            <option value="OFFER">Offer</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Notes</label>
          <textarea
            name="notes"
            rows={3}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Save application"}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
      />
    </div>
  );
}
