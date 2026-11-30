import { Link } from 'react-router';
import { CheckCircle2, AlertCircle, XCircle, Info, ArrowLeft } from 'lucide-react';

export function DesignSystem() {
  return (
    <div className="min-h-screen bg-surface p-8">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Back Button */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border hover:bg-muted transition-colors"
          style={{ color: 'var(--text-primary)' }}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Dashboard</span>
        </Link>

        {/* Header */}
        <div className="text-center space-y-4">
          <h1 style={{ fontSize: '3rem', color: 'var(--text-primary)' }}>Design System</h1>
          <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)' }}>
            LearnHub E-Learning Platform
          </p>
          <p style={{ color: 'var(--text-tertiary)' }}>
            Clean • Soft • Professional • Content First • Enterprise Grade
          </p>
        </div>

        {/* Color System */}
        <section className="bg-card p-8 rounded-xl border border-border space-y-6">
          <h2 style={{ color: 'var(--text-primary)' }}>Color System</h2>

          <div>
            <h3 className="mb-4" style={{ color: 'var(--text-primary)' }}>Primary - Teal</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="h-24 rounded-xl mb-2" style={{ backgroundColor: 'var(--primary)' }}></div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Primary</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>#0EA5A4</p>
              </div>
              <div>
                <div className="h-24 rounded-xl mb-2" style={{ backgroundColor: 'var(--primary-light)' }}></div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Primary Light</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>#E0F7F7</p>
              </div>
              <div>
                <div className="h-24 rounded-xl mb-2" style={{ backgroundColor: 'var(--primary-dark)' }}></div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Primary Dark</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>#0B7E7D</p>
              </div>
              <div>
                <div className="h-24 rounded-xl mb-2 border border-border" style={{ backgroundColor: 'var(--primary-foreground)' }}></div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Primary Foreground</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>#FFFFFF</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-4" style={{ color: 'var(--text-primary)' }}>Semantic Colors</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="h-24 rounded-xl mb-2" style={{ backgroundColor: 'var(--success)' }}></div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Success</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>#10B981</p>
              </div>
              <div>
                <div className="h-24 rounded-xl mb-2" style={{ backgroundColor: 'var(--warning)' }}></div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Warning</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>#F59E0B</p>
              </div>
              <div>
                <div className="h-24 rounded-xl mb-2" style={{ backgroundColor: 'var(--error)' }}></div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Error</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>#EF4444</p>
              </div>
              <div>
                <div className="h-24 rounded-xl mb-2 border border-border" style={{ backgroundColor: 'var(--background)' }}></div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Background</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>#FFFFFF</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-4" style={{ color: 'var(--text-primary)' }}>Neutral Colors</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="h-24 rounded-xl mb-2 border border-border" style={{ backgroundColor: 'var(--surface)' }}></div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Surface</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>#FAFAFA</p>
              </div>
              <div>
                <div className="h-24 rounded-xl mb-2 border border-border" style={{ backgroundColor: 'var(--card)' }}></div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Card</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>#FFFFFF</p>
              </div>
              <div>
                <div className="h-24 rounded-xl mb-2 border border-border" style={{ backgroundColor: 'var(--muted)' }}></div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Muted</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>#F3F4F6</p>
              </div>
              <div>
                <div className="h-24 rounded-xl mb-2" style={{ backgroundColor: 'var(--border)' }}></div>
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Border</p>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>#E5E7EB</p>
              </div>
            </div>
          </div>
        </section>

        {/* Typography */}
        <section className="bg-card p-8 rounded-xl border border-border space-y-6">
          <h2 style={{ color: 'var(--text-primary)' }}>Typography</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Font Family: Plus Jakarta Sans</p>

          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-border">
              <h1 style={{ color: 'var(--text-primary)' }}>Heading 1 - Main Page Titles</h1>
              <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>Font size: 2xl, Weight: 500</p>
            </div>

            <div className="p-4 rounded-xl border border-border">
              <h2 style={{ color: 'var(--text-primary)' }}>Heading 2 - Section Titles</h2>
              <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>Font size: xl, Weight: 500</p>
            </div>

            <div className="p-4 rounded-xl border border-border">
              <h3 style={{ color: 'var(--text-primary)' }}>Heading 3 - Subsection Titles</h3>
              <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>Font size: lg, Weight: 500</p>
            </div>

            <div className="p-4 rounded-xl border border-border">
              <p style={{ color: 'var(--text-primary)' }}>Body - Regular paragraph text for content and descriptions</p>
              <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>Font size: base, Weight: 400</p>
            </div>

            <div className="p-4 rounded-xl border border-border">
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Caption - Small text for metadata and hints</p>
              <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>Font size: sm, Weight: 400</p>
            </div>
          </div>
        </section>

        {/* Buttons */}
        <section className="bg-card p-8 rounded-xl border border-border space-y-6">
          <h2 style={{ color: 'var(--text-primary)' }}>Buttons</h2>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-4">
              <button
                className="px-6 py-3 rounded-xl font-medium transition-colors"
                style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
              >
                Primary Button
              </button>
              <button
                className="px-6 py-3 rounded-xl font-medium border border-border hover:bg-muted transition-colors"
                style={{ color: 'var(--text-primary)' }}
              >
                Secondary Button
              </button>
              <button
                className="px-6 py-3 rounded-xl font-medium transition-colors"
                style={{ backgroundColor: 'var(--success)', color: 'var(--success-foreground)' }}
              >
                Success Button
              </button>
              <button
                className="px-6 py-3 rounded-xl font-medium transition-colors"
                style={{ backgroundColor: 'var(--error)', color: 'var(--error-foreground)' }}
              >
                Danger Button
              </button>
              <button
                className="px-6 py-3 rounded-xl font-medium transition-colors opacity-50 cursor-not-allowed"
                style={{ backgroundColor: 'var(--muted)', color: 'var(--text-secondary)' }}
                disabled
              >
                Disabled Button
              </button>
            </div>
          </div>
        </section>

        {/* Form Elements */}
        <section className="bg-card p-8 rounded-xl border border-border space-y-6">
          <h2 style={{ color: 'var(--text-primary)' }}>Form Elements</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Input */}
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Text Input</label>
              <input
                type="text"
                placeholder="Enter text..."
                className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2"
                style={{ backgroundColor: 'var(--input-background)', color: 'var(--text-primary)', '--tw-ring-color': 'var(--ring)' } as React.CSSProperties}
              />
            </div>

            {/* Select */}
            <div>
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Select</label>
              <select
                className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2"
                style={{ backgroundColor: 'var(--input-background)', color: 'var(--text-primary)', '--tw-ring-color': 'var(--ring)' } as React.CSSProperties}
              >
                <option>Option 1</option>
                <option>Option 2</option>
                <option>Option 3</option>
              </select>
            </div>

            {/* Textarea */}
            <div className="md:col-span-2">
              <label className="block text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Textarea</label>
              <textarea
                rows={4}
                placeholder="Enter description..."
                className="w-full px-4 py-3 rounded-xl border border-input-border focus:outline-none focus:ring-2 resize-none"
                style={{ backgroundColor: 'var(--input-background)', color: 'var(--text-primary)', '--tw-ring-color': 'var(--ring)' } as React.CSSProperties}
              />
            </div>

            {/* Checkbox */}
            <div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-5 h-5 rounded accent-[var(--primary)]"
                />
                <span style={{ color: 'var(--text-primary)' }}>Checkbox Option</span>
              </label>
            </div>

            {/* Radio */}
            <div className="space-y-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="radio-group"
                  className="w-5 h-5 accent-[var(--primary)]"
                />
                <span style={{ color: 'var(--text-primary)' }}>Radio Option 1</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="radio-group"
                  className="w-5 h-5 accent-[var(--primary)]"
                />
                <span style={{ color: 'var(--text-primary)' }}>Radio Option 2</span>
              </label>
            </div>
          </div>
        </section>

        {/* Badges */}
        <section className="bg-card p-8 rounded-xl border border-border space-y-6">
          <h2 style={{ color: 'var(--text-primary)' }}>Badges</h2>

          <div className="flex flex-wrap gap-3">
            <span className="px-4 py-2 rounded-xl font-medium" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
              Primary Badge
            </span>
            <span className="px-4 py-2 rounded-xl font-medium" style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)' }}>
              Success Badge
            </span>
            <span className="px-4 py-2 rounded-xl font-medium" style={{ backgroundColor: 'var(--warning-light)', color: 'var(--warning)' }}>
              Warning Badge
            </span>
            <span className="px-4 py-2 rounded-xl font-medium" style={{ backgroundColor: 'var(--error-light)', color: 'var(--error)' }}>
              Error Badge
            </span>
            <span className="px-4 py-2 rounded-xl font-medium" style={{ backgroundColor: 'var(--muted)', color: 'var(--text-primary)' }}>
              Neutral Badge
            </span>
          </div>
        </section>

        {/* Cards */}
        <section className="bg-card p-8 rounded-xl border border-border space-y-6">
          <h2 style={{ color: 'var(--text-primary)' }}>Cards</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-card p-6 rounded-xl border border-border">
              <h3 className="mb-2" style={{ color: 'var(--text-primary)' }}>Basic Card</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                Simple card with border and padding
              </p>
            </div>

            <div className="bg-card p-6 rounded-xl border border-border hover:shadow-lg transition-shadow cursor-pointer">
              <h3 className="mb-2" style={{ color: 'var(--text-primary)' }}>Hover Card</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                Card with hover effect
              </p>
            </div>

            <div className="p-6 rounded-xl" style={{ background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)' }}>
              <h3 className="mb-2 text-white">Gradient Card</h3>
              <p className="text-white/90">
                Card with gradient background
              </p>
            </div>
          </div>
        </section>

        {/* Alerts */}
        <section className="bg-card p-8 rounded-xl border border-border space-y-6">
          <h2 style={{ color: 'var(--text-primary)' }}>Alerts</h2>

          <div className="space-y-4">
            <div className="p-4 rounded-xl flex items-start gap-3" style={{ backgroundColor: 'var(--primary-light)' }}>
              <Info className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--primary)' }} />
              <div>
                <p className="font-medium mb-1" style={{ color: 'var(--primary)' }}>Info Alert</p>
                <p className="text-sm" style={{ color: 'var(--text-primary)' }}>This is an informational message for the user.</p>
              </div>
            </div>

            <div className="p-4 rounded-xl flex items-start gap-3" style={{ backgroundColor: 'var(--success-light)' }}>
              <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--success)' }} />
              <div>
                <p className="font-medium mb-1" style={{ color: 'var(--success)' }}>Success Alert</p>
                <p className="text-sm" style={{ color: 'var(--text-primary)' }}>Your action was completed successfully.</p>
              </div>
            </div>

            <div className="p-4 rounded-xl flex items-start gap-3" style={{ backgroundColor: 'var(--warning-light)' }}>
              <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--warning)' }} />
              <div>
                <p className="font-medium mb-1" style={{ color: 'var(--warning)' }}>Warning Alert</p>
                <p className="text-sm" style={{ color: 'var(--text-primary)' }}>Please review this warning message carefully.</p>
              </div>
            </div>

            <div className="p-4 rounded-xl flex items-start gap-3" style={{ backgroundColor: 'var(--error-light)' }}>
              <XCircle className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: 'var(--error)' }} />
              <div>
                <p className="font-medium mb-1" style={{ color: 'var(--error)' }}>Error Alert</p>
                <p className="text-sm" style={{ color: 'var(--text-primary)' }}>An error occurred. Please try again.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Table */}
        <section className="bg-card p-8 rounded-xl border border-border space-y-6">
          <h2 style={{ color: 'var(--text-primary)' }}>Table</h2>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2" style={{ borderColor: 'var(--border)' }}>
                  <th className="text-left p-4" style={{ color: 'var(--text-primary)' }}>Nama</th>
                  <th className="text-left p-4" style={{ color: 'var(--text-primary)' }}>Email</th>
                  <th className="text-left p-4" style={{ color: 'var(--text-primary)' }}>Status</th>
                  <th className="text-left p-4" style={{ color: 'var(--text-primary)' }}>Progress</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'John Doe', email: 'john@example.com', status: 'active', progress: 75 },
                  { name: 'Jane Smith', email: 'jane@example.com', status: 'active', progress: 60 },
                  { name: 'Bob Johnson', email: 'bob@example.com', status: 'completed', progress: 100 },
                ].map((row, index) => (
                  <tr key={index} className="border-b hover:bg-muted transition-colors" style={{ borderColor: 'var(--border)' }}>
                    <td className="p-4" style={{ color: 'var(--text-primary)' }}>{row.name}</td>
                    <td className="p-4" style={{ color: 'var(--text-secondary)' }}>{row.email}</td>
                    <td className="p-4">
                      <span
                        className="px-3 py-1 rounded-lg text-sm font-medium"
                        style={{
                          backgroundColor: row.status === 'completed' ? 'var(--success-light)' : 'var(--primary-light)',
                          color: row.status === 'completed' ? 'var(--success)' : 'var(--primary)',
                        }}
                      >
                        {row.status === 'completed' ? 'Selesai' : 'Aktif'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${row.progress}%`, backgroundColor: 'var(--primary)' }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                          {row.progress}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Pagination */}
        <section className="bg-card p-8 rounded-xl border border-border space-y-6">
          <h2 style={{ color: 'var(--text-primary)' }}>Pagination</h2>

          <div className="flex items-center justify-center gap-2">
            <button
              className="px-4 py-2 rounded-xl border border-border hover:bg-muted transition-colors"
              style={{ color: 'var(--text-primary)' }}
            >
              Previous
            </button>
            <button
              className="px-4 py-2 rounded-xl transition-colors"
              style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
            >
              1
            </button>
            <button
              className="px-4 py-2 rounded-xl border border-border hover:bg-muted transition-colors"
              style={{ color: 'var(--text-primary)' }}
            >
              2
            </button>
            <button
              className="px-4 py-2 rounded-xl border border-border hover:bg-muted transition-colors"
              style={{ color: 'var(--text-primary)' }}
            >
              3
            </button>
            <button
              className="px-4 py-2 rounded-xl border border-border hover:bg-muted transition-colors"
              style={{ color: 'var(--text-primary)' }}
            >
              Next
            </button>
          </div>
        </section>

        {/* Spacing & Radius */}
        <section className="bg-card p-8 rounded-xl border border-border space-y-6">
          <h2 style={{ color: 'var(--text-primary)' }}>Spacing & Border Radius</h2>

          <div>
            <h3 className="mb-4" style={{ color: 'var(--text-primary)' }}>Border Radius</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="h-24 border-2 border-primary mb-2" style={{ borderRadius: '0.5rem', backgroundColor: 'var(--primary-light)' }}></div>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Small - 8px</p>
              </div>
              <div>
                <div className="h-24 border-2 border-primary mb-2" style={{ borderRadius: '0.75rem', backgroundColor: 'var(--primary-light)' }}></div>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Medium - 12px</p>
              </div>
              <div>
                <div className="h-24 border-2 border-primary mb-2" style={{ borderRadius: '1rem', backgroundColor: 'var(--primary-light)' }}></div>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Large - 16px</p>
              </div>
              <div>
                <div className="h-24 border-2 border-primary mb-2 rounded-full" style={{ backgroundColor: 'var(--primary-light)' }}></div>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Full - Circle</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
