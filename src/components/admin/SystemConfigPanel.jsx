import { useEffect, useState } from 'react'
import Alert from '../ui/Alert.jsx'
import Button from '../ui/Button.jsx'
import Checkbox from '../ui/Checkbox.jsx'
import StatusPill from '../common/StatusPill.jsx'
import TextField from '../ui/TextField.jsx'

const defaults = {
  maintenance_mode: false,
  registration_enabled: true,
  max_lists_per_user: 100,
  max_items_per_list: 1000,
}

// GET returns live defaults. PUT is documented to answer 501, so the response
// is shown as a notice instead of claiming the value was saved.
export default function SystemConfigPanel({ config, loading, error, notice, busy, canUpdate, onSave }) {
  const [form, setForm] = useState(defaults)

  useEffect(() => {
    if (config) setForm({ ...defaults, ...config })
  }, [config])

  const set = (name, value) => setForm((previous) => ({ ...previous, [name]: value }))

  function submit(event) {
    event.preventDefault()
    if (!canUpdate) return
    onSave?.({
      ...form,
      max_lists_per_user: Number(form.max_lists_per_user),
      max_items_per_list: Number(form.max_items_per_list),
    })
  }

  return (
    <section aria-labelledby="config-heading">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="config-heading" className="text-h5 text-ink">System configuration</h2>
          <p className="mt-1 text-body-sm text-ink-secondary">Live values from GET /api/admin/config.</p>
        </div>
        <StatusPill tone={canUpdate ? 'info' : 'neutral'}>
          {canUpdate ? 'Read / write' : 'Read only'}
        </StatusPill>
      </div>

      {loading && <p role="status" className="text-body-sm text-ink-secondary">Loading configuration…</p>}
      {error && <Alert tone="error" title="Could not load configuration">{error}</Alert>}
      {notice && <Alert tone="info" title="Server response" className="mb-4">{notice}</Alert>}

      {!loading && !error && (
        <form onSubmit={submit} className="flex flex-col gap-5">
          <Checkbox
            checked={Boolean(form.maintenance_mode)}
            disabled={!canUpdate}
            onChange={(event) => set('maintenance_mode', event.target.checked)}
            label="Maintenance mode"
          />
          <Checkbox
            checked={Boolean(form.registration_enabled)}
            disabled={!canUpdate}
            onChange={(event) => set('registration_enabled', event.target.checked)}
            label="Registration enabled"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id="config-max-lists"
              label="Max lists per user"
              type="number"
              min="1"
              value={form.max_lists_per_user}
              disabled={!canUpdate}
              onChange={(event) => set('max_lists_per_user', event.target.value)}
            />
            <TextField
              id="config-max-items"
              label="Max items per list"
              type="number"
              min="1"
              value={form.max_items_per_list}
              disabled={!canUpdate}
              onChange={(event) => set('max_items_per_list', event.target.value)}
            />
          </div>

          {canUpdate && (
            <div className="flex flex-wrap gap-3">
              <Button type="submit" loading={busy} disabled={busy}>Save configuration</Button>
              <Button type="button" variant="secondary" onClick={() => setForm({ ...defaults, ...config })}>
                Reset
              </Button>
            </div>
          )}
        </form>
      )}
    </section>
  )
}
